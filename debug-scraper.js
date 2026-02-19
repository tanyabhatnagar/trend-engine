const axios = require('axios');
const fs = require('fs');

async function debug() {
    const url = 'https://www.myntra.com/sarees/sangria/sangria-floral-embroidered-net-saree/24780750/buy';
    console.log(`Downloading HTML from: ${url}`);

    try {
        const { data } = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.9',
            },
            timeout: 10000
        });

        fs.writeFileSync('debug_myntra.html', data);
        console.log('Saved to debug_myntra.html. Analyzing...');

        // Simple check for "Shield" or "Access Denied" or "Captcha"
        if (data.includes('Access Denied') || data.includes('security check')) {
            console.log('🚨 BLOCKED: Page contains Access Denied/Security Check');
        } else {
            console.log('✅ Access seems OK (no obvious block message).');
        }

        // Check for specific Myntra identifiers
        if (data.includes('pdp-price')) {
            console.log('✅ Found .pdp-price class');
        } else {
            console.log('❌ CSS Class .pdp-price NOT found');
        }

        if (data.includes('application/ld+json')) {
            console.log('✅ Found JSON-LD script');
        } else {
            console.log('❌ JSON-LD script NOT found');
        }

    } catch (e) {
        console.error('Error fetching:', e.message);
    }
}

debug();
