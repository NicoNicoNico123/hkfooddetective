// src/utils/openriceService.js

/**
 * Get district name from coordinates using OpenStreetMap Nominatim API
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @param {string} lang - Language code ('en' or 'zh')
 * @returns {Promise<string|null>} - District name or null if not found
 */
export async function getDistrictFromCoords(lat, lng, lang = 'en') {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1&accept-language=${lang}`);
        const data = await response.json();

        // Try to extract district from different parts of the address
        const district =
            data.address.suburb ||
            data.address.district ||
            data.address.neighbourhood ||
            data.address.city_district ||
            data.address.city;

        return district;
    } catch (error) {
        console.error('Error getting district name:', error);
        return null;
    }
}

/**
 * Scrape OpenRice for restaurants using CORS proxy
 * @param {string} district - District name to search for
 * @param {Object} location - User location {lat, lng}
 * @returns {Promise<Array>} - Array of restaurant objects
 */
export async function scrapeOpenRice(district, location) {
    const corsProxy = 'https://corsproxy.io/?';
    const url = `https://www.openrice.com/en/hongkong/restaurants?what=${encodeURIComponent(district)}`;

    try {
        const response = await fetch(corsProxy + encodeURIComponent(url));
        const html = await response.text();

        // Create a DOM parser to parse the HTML response
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');

        // Extract restaurants
        const restaurants = [];
        const restaurantElements = doc.querySelectorAll('.poi-dish-card');

        restaurantElements.forEach((el, index) => {
            try {
                const name = el.querySelector('.name-text')?.textContent.trim();
                const cuisineElement = el.querySelector('.details-wrapper .tag-list');
                const cuisine = cuisineElement ? Array.from(cuisineElement.querySelectorAll('span')).map(span => span.textContent.trim()).join(', ') : '';

                // Try to extract rating
                const ratingText = el.querySelector('.score')?.textContent.trim();
                const rating = ratingText ? parseFloat(ratingText) : 0;

                // Extract price range
                const priceText = el.querySelector('.price-range')?.textContent.trim();

                // Extract address
                const addressElement = el.querySelector('.address-info');
                const address = addressElement ? addressElement.textContent.trim() : '';

                // Extract thumbnail image
                const imageElement = el.querySelector('.dish-img img');
                const image = imageElement ? imageElement.getAttribute('src') : '';

                // Extract restaurant link
                const linkElement = el.querySelector('a.poi-name-url');
                const link = linkElement ? 'https://www.openrice.com' + linkElement.getAttribute('href') : '';

                // Create estimated coordinates based on user location (since we don't have exact coordinates)
                // This will place restaurants in a grid pattern around the user's location
                const offset = 0.001; // approximately 100m
                const row = Math.floor(index / 3);
                const col = index % 3;
                const lat = location.lat + (row * offset * (Math.random() > 0.5 ? 1 : -1));
                const lng = location.lng + (col * offset * (Math.random() > 0.5 ? 1 : -1));

                restaurants.push({
                    id: index + 1,
                    name: name || `Restaurant ${index + 1}`,
                    cuisine: cuisine || 'Various',
                    rating: rating,
                    price: priceText || '$$$',
                    address: address || 'Address not available',
                    image: image || '',
                    link: link || '',
                    latitude: lat,
                    longitude: lng
                });
            } catch (err) {
                console.error('Error parsing restaurant:', err);
            }
        });

        return restaurants;
    } catch (error) {
        console.error('Error scraping OpenRice:', error);
        return [];
    }
}

/**
 * Get all restaurants near a location
 * @param {Object} location - Object with latitude and longitude {lat, lng}
 * @param {string} lang - Language code ('en' or 'zh')
 * @returns {Promise<Array>} - Array of restaurant objects
 */
export async function getAllRestaurants(location, lang = 'en') {
    try {
        // Get the district name from coordinates
        const district = await getDistrictFromCoords(location.lat, location.lng, lang);

        if (!district) {
            throw new Error('Could not determine district from coordinates');
        }

        // Get restaurants for this district
        const restaurants = await scrapeOpenRice(district, location);
        return restaurants;
    } catch (error) {
        console.error('Error fetching restaurants:', error);
        throw error;
    }
}