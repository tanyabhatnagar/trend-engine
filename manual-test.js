const axios = require('axios');
const ScraperFactory = require('./scrapers/ScraperFactory');

async function test() {
    // 1. EDIT THIS URL TO A REAL PRODUCT URL IF NEEDED
    // Current: Myntra product
    const url = 'https://www.myntra.com/sarees/sangria/sangria-floral-embroidered-net-saree/24780750/buy';

    console.log(`\n🔍 Testing Scraper for URL: ${url}\n`);

    try {
        const scraper = ScraperFactory.getScraper(url);
        console.log(`✅ Scraper Detected: ${scraper.constructor.name}`);

        console.log('⏳ Scraping... (this may take a few seconds)');

        // ACTUAL SCRAPE CALL
        const data = await scraper.scrape();

        console.log('\n🎉 Scrape Successful!');
        console.log('------------------------------------------------');
        console.log(JSON.stringify(data, null, 2));
        console.log('------------------------------------------------\n');

    } catch (e) {
        console.error('\n❌ Scrape Failed:');
        console.error(e.message);
        console.error(e.stack);
        console.log('------------------------------------------------');
        console.log('If 403/503: The site might be blocking axios/user-agent.');
        console.log('If 404: The product URL might be expired.');
    }
}

test();
