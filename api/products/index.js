const connectToDatabase = require('../../lib/db');
const Product = require('../../models/Product');
const ScraperFactory = require('../../scrapers/ScraperFactory');

module.exports = async (req, res) => {
    // CORS wrappers could be added here or via proper vercel.json headers
    // For now simple checks.

    await connectToDatabase();

    if (req.method === 'GET') {
        try {
            const products = await Product.find({})
                .select('name currentPrice currency availability platform status nextCheckAt url')
                .sort({ createdAt: -1 })
                .limit(100); // Pagination recommended for real prod, capped for now

            res.status(200).json(products);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch products' });
        }
    } else if (req.method === 'POST') {
        try {
            const { url } = req.body;

            if (!url) {
                return res.status(400).json({ error: 'URL is required' });
            }

            // 1. Validate Platform
            let platform;
            try {
                platform = ScraperFactory.detectPlatform(url);
                if (platform === 'unknown') {
                    // Optional: allow unknown but won't scrape? Or block.
                    // Requirement says: "Accepts product URLs from at least 2 different e-commerce platforms"
                    return res.status(400).json({ error: 'Platform not supported. We only support H&M and Myntra.' });
                }
            } catch (e) {
                return res.status(400).json({ error: e.message });
            }

            // 2. Check overlap
            const existing = await Product.findOne({ url });
            if (existing) {
                return res.status(200).json(existing); // Idempotent-ish
            }

            // 3. Create Product
            // We do NOT scrape here. We set nextCheckAt to NOW so the next batch job picks it up.
            const product = await Product.create({
                url,
                platform,
                nextCheckAt: new Date(), // Due immediately
                status: 'active'
            });

            res.status(201).json(product);

        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to create product' });
        }
    } else {
        res.status(405).json({ error: 'Method not allowed' });
    }
};
