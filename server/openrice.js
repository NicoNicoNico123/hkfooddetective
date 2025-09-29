// openrice-api.js
const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// Enable CORS for all origins
app.use(cors());

// Single endpoint for OpenRice data
app.get('/api/openrice', async (req, res) => {
    try {
        const { district, lat, lng } = req.query;

        if (!district || !lat || !lng) {
            return res.status(400).json({
                error: 'Missing required parameters: district, lat, lng'
            });
        }

        const location = { lat: parseFloat(lat), lng: parseFloat(lng) };

        // Fetch data from OpenRice
        const url = `https://www.openrice.com/en/hongkong/restaurants?what=${encodeURIComponent(district)}`;

        const response = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.110 Safari/537.36'
            }
        });

        // Parse HTML
        const $ = cheerio.load(response.data);
        const restaurants = [];

        $('.poi-dish-card').each((index, element) => {
            try {
                const name = $(element).find('.name-text').text().trim();
                const cuisineSpans = $(element).find('.details-wrapper .tag-list span');
                const cuisine = cuisineSpans.map((i, el) => $(el).text().trim()).get().join(', ');
                const ratingText = $(element).find('.score').text().trim();
                const rating = ratingText ? parseFloat(ratingText) : 0;
                const priceText = $(element).find('.price-range').text().trim();
                const address = $(element).find('.address-info').text().trim();
                const image = $(element).find('.dish-img img').attr('src') || '';
                const linkElement = $(element).find('a.poi-name-url');
                const link = linkElement.length ? 'https://www.openrice.com' + linkElement.attr('href') : '';

                // Create estimated coordinates
                const offset = 0.001;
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
                    image: image,
                    link: link,
                    latitude: lat,
                    longitude: lng
                });
            } catch (err) {
                console.error('Error parsing restaurant:', err);
            }
        });

        res.json({ restaurants });
    } catch (error) {
        console.error('Error fetching OpenRice data:', error);
        res.status(500).json({ error: 'Failed to fetch OpenRice data' });
    }
});

app.listen(PORT, () => {
    console.log(`OpenRice API server running on port ${PORT}`);
});