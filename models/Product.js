const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    url: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    platform: {
        type: String,
        required: true,
        enum: ['hm', 'myntra', 'amazon', 'unknown'], // Add more as needed
    },
    name: {
        type: String,
        trim: true,
    },
    currentPrice: {
        type: Number,
    },
    currency: {
        type: String,
        default: 'INR',
    },
    availability: {
        type: Boolean,
        default: true,
    },
    lastCheckedAt: {
        type: Date,
    },
    nextCheckAt: {
        type: Date,
        default: Date.now,
        index: true, // Critical for lazy scheduling
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'error'],
        default: 'active',
        index: true,
    },
}, { timestamps: true });

// Compound index for platform-specific queries if needed
ProductSchema.index({ platform: 1, status: 1 });

module.exports = mongoose.models.Product || mongoose.model('Product', ProductSchema);
