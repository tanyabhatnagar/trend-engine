/**
 * Normalizes price strings to numbers and handles availability.
 * @param {string} priceString - Raw price string (e.g., "Rs. 1,299", "$12.99")
 * @param {string|boolean} availabilityInput - Raw availability (e.g., "In Stock", true)
 * @returns {object} - { price: number, availability: boolean }
 */
function normalizePrice(priceString, availabilityInput = true) {
    let price = 0;
    let availability = false;

    try {
        if (priceString) {
            // Remove all non-numeric characters except dots
            const cleanString = priceString.toString().replace(/[^0-9.]/g, '');
            price = parseFloat(cleanString);
        }

        if (isNaN(price)) {
            price = 0;
        }

        // Normalize availability
        if (typeof availabilityInput === 'string') {
            const lower = availabilityInput.toLowerCase();
            availability = !lower.includes('out of stock') && !lower.includes('sold out') && !lower.includes('currently unavailable');
        } else {
            availability = !!availabilityInput;
        }

        // If price is 0, usually means out of stock or error, but strict check depends on business logic. 
        // Here we assume price > 0 for valid stock unless explicitly stated otherwise, 
        // but some items might be free? Unlikely for fashion.
        if (price === 0) {
            availability = false;
        }

    } catch (error) {
        console.error('Error normalizing price:', error);
        price = 0;
        availability = false;
    }

    return { price, availability };
}

module.exports = normalizePrice;
