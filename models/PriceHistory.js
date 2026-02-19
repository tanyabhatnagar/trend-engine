const mongoose = require('mongoose');

const PriceHistorySchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
        index: true,
    },
    price: {
        type: Number,
        required: true,
    },
    changeType: {
        type: String,
        enum: ['cheaper', 'costlier', 'same', 'initial'],
        required: true,
    },
    timestamp: {
        type: Date,
        default: Date.now,
        index: true,
    },
});

module.exports = mongoose.models.PriceHistory || mongoose.model('PriceHistory', PriceHistorySchema);
