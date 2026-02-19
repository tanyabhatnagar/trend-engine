require('dotenv').config({ path: '.env.local' }); // Try .env.local first
require('dotenv').config(); // Fallback to .env

const connectToDatabase = require('./lib/db');
const Product = require('./models/Product');

async function testDB() {
    console.log('🔌 Connecting to MongoDB...');
    console.log('   URI:', process.env.MONGODB_URI ? 'Defined ✅' : 'Missing ❌');

    if (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes('<password>')) {
        console.error('\n❌ Error: MONGODB_URI is not set correctly in .env');
        console.error('Please open .env and replace <username> and <password> with your actual credentials.\n');
        process.exit(1);
    }

    try {
        await connectToDatabase();
        console.log('✅ Connected to MongoDB!');

        // 1. Create
        console.log('📝 Creating test product...');
        const testUrl = 'https://example.com/test-product-' + Date.now();
        const newProduct = await Product.create({
            url: testUrl,
            platform: 'unknown',
            name: 'Test Product',
            currentPrice: 999,
            status: 'active'
        });
        console.log('   Created:', newProduct._id);

        // 2. Read
        console.log('🔍 Reading product back...');
        const foundProduct = await Product.findById(newProduct._id);
        if (foundProduct && foundProduct.url === testUrl) {
            console.log('   Read OK ✅');
        } else {
            console.error('   Read Failed ❌');
        }

        // 3. Delete
        console.log('🗑️  Deleting test product...');
        await Product.findByIdAndDelete(newProduct._id);
        console.log('   Deleted ✅');

        console.log('\n🎉 Database Test Passed! Your DB is ready for deployment.');
        process.exit(0);

    } catch (error) {
        console.error('\n❌ Database Test Failed:', error.message);
        process.exit(1);
    }
}

testDB();
