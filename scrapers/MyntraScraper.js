const axios = require('axios');
const cheerio = require('cheerio');
const BaseScraper = require('./BaseScraper');
const normalizePrice = require('../utils/normalizePrice');

class MyntraScraper extends BaseScraper {
    constructor(url) {
        super(url);
    }

    async scrape() {
        try {
            const { data } = await axios.get(this.url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
                    'Accept-Language': 'en-US,en;q=0.9',
                    'Cache-Control': 'no-cache',
                    'Pragma': 'no-cache',
                },
                timeout: 30000 // Increased to 30s
            });

            const $ = cheerio.load(data);
            let productData = {
                name: null,
                price: 0,
                currency: 'INR',
                availability: false,
                platform: 'myntra'
            };

            // Strategy 1: JSON-LD (Myntra uses standard Schema.org)
            // Iterate over ALL script tags to find the one with @type="Product"
            $('script[type="application/ld+json"]').each((i, el) => {
                try {
                    const content = $(el).html();
                    if (!content) return;

                    const json = JSON.parse(content);

                    // Handle if it's a graph or direct object or array
                    // Myntra sometimes nests things in @graph
                    const items = json['@graph'] || (Array.isArray(json) ? json : [json]);

                    for (const item of items) {
                        if (item && item['@type'] === 'Product') {
                            // Found it!
                            productData.name = item.name;

                            let offer = item.offers;
                            // Offers can be an array or single object
                            if (Array.isArray(offer)) offer = offer[0];

                            if (offer) {
                                productData.price = parseFloat(offer.price);
                                productData.currency = offer.priceCurrency || 'INR';

                                // Availability string varies
                                if (offer.availability) {
                                    const avail = offer.availability.toLowerCase();
                                    productData.availability = avail.includes('instock') || avail.includes('instock');
                                }
                            }
                            // Break after finding first valid product block
                            return false;
                        }
                    }
                } catch (e) {
                    // ignore parse errors for non-relevant blocks
                }
            });
            console.log('JSON-LD Parse Result:', productData);

            // Strategy 2: Script Data (Myntra often stores state in a script tag like window.__myx = ...)
            if (!productData.name || !productData.price) {
                // This is a fallback if JSON-LD fails or is missing
                // Attempt to read window.__myx variable which contains full state
                const scriptContent = $('script:contains("window.__myx")').html();
                if (scriptContent) {
                    // Very rough regex extraction as a backup
                    try {
                        const priceMatch = scriptContent.match(/"price":(\d+)/);
                        if (priceMatch) productData.price = parseFloat(priceMatch[1]);

                        const nameMatch = scriptContent.match(/"name":"([^"]+)"/);
                        if (nameMatch) productData.name = nameMatch[1];
                    } catch (e) { }
                }
            }

            // Strategy 3: CSS Selectors fallback
            if (!productData.name) {
                productData.name = $('.pdp-title').text().trim() + ' ' + $('.pdp-name').text().trim();
            }

            if (!productData.price) {
                const priceText = $('.pdp-price').first().text().trim();
                productData.price = normalizePrice(priceText).price;
            }

            // If price found but availability unset, assume in stock if no OOS markers
            if (productData.price > 0 && !productData.availability) {
                // Default to true if price exists, unless explicit OOS logic found
                productData.availability = true;
            }

            return productData;

        } catch (error) {
            console.error(`Failed to scrape Myntra: ${this.url}`, error.message);
            throw new Error(`Scraping failed: ${error.message}`);
        }
    }
}

module.exports = MyntraScraper;
