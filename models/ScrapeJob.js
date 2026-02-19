const mongoose = require('mongoose');

const ScrapeJobSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed'],
        default: 'pending',
        index: true,
    },
    attempts: {
        type: Number,
        default: 0,
    },
    lockedAt: {
        type: Date,
        index: true, // For timeout cleanup
    },
    error: {
        type: String,
    },
}, { timestamps: true });

// Clean up old completed jobs automatically after 7 days
ScrapeJobSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 7 });

module.exports = mongoose.models.ScrapeJob || mongoose.model('ScrapeJob', ScrapeJobSchema);
