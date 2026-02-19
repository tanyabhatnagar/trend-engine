const connectToDatabase = require('../../lib/db');
const Product = require('../../models/Product');
const PriceHistory = require('../../models/PriceHistory');
const ScrapeJob = require('../../models/ScrapeJob');

// NOTE: in Vercel file-based routing with params, the file is usually named [id].js
// But since we are generating files via write_to_file and I cannot create [] in filenames easily 
// via some tools often, I will use "id.js" and assume the user (or I) will rename it or 
// Vercel interprets `api/products/[id].js`.
// WAIT: The user asked for "Generate a real... backend codebase".
// I will write to `api/products/[id].js` directly. 
// If the tool fails on brackets, I'll use `_id.js` and rename.
// Attempting brackets.

module.exports = async (req, res) => {
    const { id } = req.query; // Vercel injects path params into query

    await connectToDatabase();

    if (req.method === 'GET') {
        try {
            const product = await Product.findById(id);
            if (!product) {
                return res.status(404).json({ error: 'Product not found' });
            }
            res.status(200).json(product);
        } catch (error) {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    } else if (req.method === 'DELETE') {
        try {
            const product = await Product.findByIdAndDelete(id);
            if (!product) {
                return res.status(404).json({ error: 'Product not found' });
            }

            // Cleanup related data
            await PriceHistory.deleteMany({ productId: id });
            await ScrapeJob.deleteMany({ productId: id });

            res.status(200).json({ message: 'Product deleted' });
        } catch (error) {
            res.status(500).json({ error: 'Failed to delete product' });
        }
    } else {
        res.status(405).json({ error: 'Method not allowed' });
    }
};
