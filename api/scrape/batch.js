const connectToDatabase = require('../../lib/db');
const Product = require('../../models/Product');
const JobQueueService = require('../../services/JobQueueService');
const ScraperFactory = require('../../scrapers/ScraperFactory');
const PriceService = require('../../services/PriceService');

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    // Set a strict execution timeout to return response before Vercel kills it
    // Vercel function limit is usually 10s (hobby) or 60s (pro). 
    // We aim for 9s max to be safe.
    const EXECUTION_LIMIT_MS = 9000;
    const startTime = Date.now();

    try {
        await connectToDatabase();

        // 1. Lazy Scheduling: Find products due for update and create jobs
        // We limit this to avoid checking 10,000 products every time. 
        // Just check enough to keep the queue flowing.
        const productsDue = await Product.find({
            status: 'active',
            nextCheckAt: { $lte: new Date() }
        }).limit(20).select('_id');

        let jobsCreated = 0;
        for (const prod of productsDue) {
            const job = await JobQueueService.addJob(prod._id);
            if (job) jobsCreated++;
        }

        // 2. Process Batch
        // We take a small batch (e.g., 5) to ensure we finish in time.
        const batchSize = 5;
        const jobs = await JobQueueService.getBatch(batchSize);

        const results = [];

        // Process in parallel
        const promises = jobs.map(async (job) => {
            try {
                if (!job.productId) {
                    throw new Error('Product not found or deleted');
                }

                const scraper = ScraperFactory.getScraper(job.productId.url);
                const scrapedData = await scraper.scrape();

                const priceUpdate = await PriceService.updatePrice(job.productId._id, scrapedData);

                await JobQueueService.completeJob(job._id);

                return {
                    jobId: job._id,
                    status: 'completed',
                    product: job.productId.name,
                    price: scrapedData.price,
                    change: priceUpdate.changeType
                };

            } catch (error) {
                console.error(`Job ${job._id} failed:`, error);
                await JobQueueService.failJob(job._id, error);
                return { jobId: job._id, status: 'failed', error: error.message };
            }
        });

        const processed = await Promise.all(promises);

        // 3. Response
        const duration = Date.now() - startTime;
        res.status(200).json({
            message: 'Batch processing completed',
            jobsCreated,
            processed: processed.length,
            duration: `${duration}ms`,
            results
        });

    } catch (error) {
        console.error('Batch Execution Failed:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
