const connectToDatabase = require('../../../lib/db');
const PriceHistory = require('../../../models/PriceHistory');

module.exports = async (req, res) => {
    const { id } = req.query;

    await connectToDatabase();

    if (req.method === 'GET') {
        try {
            const history = await PriceHistory.find({ productId: id })
                .sort({ timestamp: -1 })
                .limit(50); // Limit to last 50 entries

            res.status(200).json(history);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch history' });
        }
    } else {
        res.status(405).json({ error: 'Method not allowed' });
    }
};
