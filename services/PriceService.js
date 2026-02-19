const Product = require('../models/Product');
const PriceHistory = require('../models/PriceHistory');

class PriceService {
    /**
     * Updates product price and records history if changed.
     * @param {string} productId 
     * @param {object} scrapedData - { price, availability }
     */
    async updatePrice(productId, scrapedData) {
        const product = await Product.findById(productId);
        if (!product) throw new Error('Product not found');

        const newPrice = scrapedData.price;
        const oldPrice = product.currentPrice;
        let changeType = 'same';

        // Determine change type
        if (oldPrice === undefined || oldPrice === null) {
            changeType = 'initial';
        } else if (newPrice < oldPrice) {
            changeType = 'cheaper';
        } else if (newPrice > oldPrice) {
            changeType = 'costlier';
        }

        // Only save history if price changed or it's the first scrape
        // AND the new price is valid (greater than 0)
        if (changeType !== 'same' && newPrice > 0) {
            await PriceHistory.create({
                productId: product._id,
                price: newPrice,
                changeType: changeType,
                timestamp: new Date()
            });
        }

        // Update product
        // Lazy Scheduling: Check again in 6 hours if active, maybe longer if inactive?
        // For now, fixed 6 hours.
        const nextCheck = new Date(Date.now() + 6 * 60 * 60 * 1000);

        product.currentPrice = newPrice;
        product.availability = scrapedData.availability;
        product.lastCheckedAt = new Date();
        product.nextCheckAt = nextCheck;

        // If availability changed to out of stock, maybe we want to alert? 
        // For now just save state.

        await product.save();
        return { changeType, newPrice, oldPrice };
    }
}

module.exports = new PriceService();
