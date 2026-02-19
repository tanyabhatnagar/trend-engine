class BaseScraper {
    constructor(url) {
        this.url = url;
    }

    /**
     * Main scrape method to be implemented by subclasses.
     * @returns {Promise<{name: string, price: number, availability: boolean, currency: string}>}
     */
    async scrape() {
        throw new Error('Method "scrape" must be implemented');
    }

    validate() {
        throw new Error('Method "validate" must be implemented');
    }
}

module.exports = BaseScraper;
