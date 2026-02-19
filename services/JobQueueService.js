const ScrapeJob = require('../models/ScrapeJob');
const Product = require('../models/Product');

class JobQueueService {

    /**
     * Adds a job to the queue if one doesn't already exist for this product.
     * @param {string} productId 
     */
    async addJob(productId) {
        // Check if pending or processing job exists to avoid duplicates
        const existing = await ScrapeJob.findOne({
            productId: productId,
            status: { $in: ['pending', 'processing'] }
        });

        if (existing) return existing;

        return await ScrapeJob.create({
            productId: productId,
            status: 'pending'
        });
    }

    /**
     * Fetches a batch of pending jobs and locks them.
     * Atomic operation using findOneAndUpdate is tricky for batch, 
     * so we loop or use updateMany + find.
     * 
     * Strategy:
     * 1. Find N pending jobs.
     * 2. Lock them by setting status='processing' and lockedAt=now.
     * 3. Return them.
     */
    async getBatch(batchSize = 5) {
        // 1. Find pending jobs
        // We strictly limit to batchSize
        const jobs = await ScrapeJob.find({ status: 'pending' })
            .sort({ createdAt: 1 }) // FIFO
            .limit(batchSize)
            .populate('productId'); // We need the URL from the product

        // 2. Lock them
        const jobIds = jobs.map(j => j._id);
        await ScrapeJob.updateMany(
            { _id: { $in: jobIds } },
            {
                $set: {
                    status: 'processing',
                    lockedAt: new Date()
                }
            }
        );

        return jobs;
    }

    /**
     * Marks a job as completed.
     */
    async completeJob(jobId) {
        return await ScrapeJob.findByIdAndUpdate(jobId, {
            status: 'completed',
            lockedAt: null
        });
    }

    /**
     * Marks a job as failed, or retries if attempts < max.
     */
    async failJob(jobId, error) {
        const job = await ScrapeJob.findById(jobId);
        if (!job) return;

        if (job.attempts < 3) {
            // Retry
            job.status = 'pending';
            job.attempts += 1;
            job.lockedAt = null; // Release lock
            job.error = error.message;
        } else {
            // Fail permanently
            job.status = 'failed';
            job.error = error.message;
            job.lockedAt = null;
        }

        await job.save();
    }

    /**
     * Cleanup stuck jobs (e.g., server crash during processing).
     * Called optionally or via separate cron.
     */
    async cleanupStuckJobs(timeoutMinutes = 10) {
        const cutoff = new Date(Date.now() - timeoutMinutes * 60 * 1000);
        await ScrapeJob.updateMany(
            { status: 'processing', lockedAt: { $lt: cutoff } },
            { $set: { status: 'pending', lockedAt: null }, $inc: { attempts: 1 } }
        );
    }
}

module.exports = new JobQueueService();
