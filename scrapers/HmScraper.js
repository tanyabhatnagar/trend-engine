const axios = require('axios');
const cheerio = require('cheerio');
const BaseScraper = require('./BaseScraper');
const normalizePrice = require('../utils/normalizePrice');

class HmScraper extends BaseScraper {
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
                    'Accept-Encoding': 'gzip, deflate, br',
                    'Connection': 'keep-alive',
                    'Upgrade-Insecure-Requests': '1',
                    'Sec-Fetch-Dest': 'document',
                    'Sec-Fetch-Mode': 'navigate',
                    'Sec-Fetch-Site': 'none',
                    'Sec-Fetch-User': '?1',
                    'Cache-Control': 'max-age=0',
                },
                timeout: 10000 // 10s timeout
            });

            const $ = cheerio.load(data);
            let productData = {
                name: null,
                price: 0,
                currency: 'INR',
                availability: false,
                platform: 'hm'
            };

            // Strategy 1: JSON-LD
            const jsonLd = $('script[type="application/ld+json"]');
            if (jsonLd.length) {
                try {
                    // H&M often has multiple JSON-LD blocks, find the Product one
                    jsonLd.each((i, el) => {
                        const content = $(el).html();
                        const json = JSON.parse(content);
                        if (json['@type'] === 'Product') {
                            productData.name = json.name;
                            // Offers might be an array or object
                            const offer = Array.isArray(json.offers) ? json.offers[0] : json.offers;
                            productData.price = offer ? parseFloat(offer.price) : 0;
                            productData.currency = offer ? offer.priceCurrency : 'INR';
                            if (offer && offer.availability) {
                                productData.availability = offer.availability.includes('InStock');
                            }
                        }
                    });
                } catch (e) {
                    console.warn('H&M JSON-LD parsing failed, falling back to DOM', e);
                }
            }

            // Strategy 2: DOM Fallback (Classes valid as of late 2023/early 2024, might change)
            if (!productData.name || !productData.price) {

                // Name
                if (!productData.name) {
                    productData.name = $('h1.product-item-headline').text().trim() ||
                        $('h1').first().text().trim();
                }

                // Price
                if (!productData.price) {
                    const priceText = $('.price-value').text().trim() ||
                        $('#product-price').text().trim();
                    const normalized = normalizePrice(priceText); // Uses our utility
                    productData.price = normalized.price;
                }

                // Availability (H&M specific buttons often indicate state)
                if (productData.price > 0 && !productData.availability) {
                    // Check for "Add to bag" button existence or disabled state
                    const addToBagBtn = $('button.button-add-to-bag');
                    productData.availability = addToBagBtn.length > 0 && !addToBagBtn.prop('disabled');
                }
            }

            // Fallback normalization just in case
            if (typeof productData.price === 'string') {
                productData.price = normalizePrice(productData.price).price;
            }

            return productData;

        } catch (error) {
            console.error(`Failed to scrape H&M: ${this.url}`, error.message);
            throw new Error(`Scraping failed: ${error.message}`);
        }
    }
}

module.exports = HmScraper;
