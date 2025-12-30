// Browser sessionStorage cached restaurant data (more secure than sessionStorage - cleared on browser close)

const STORAGE_KEY = 'hk-food-detective-restaurants';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

// Generate restaurants around user's location
function generateRestaurantsAroundLocation(centerLocation, count = 50) {
  const restaurants = [];
  
  // Restaurant types with generic names that work anywhere
  const restaurantTypes = [
    { type: 'cantonese', names: ['Chinese Restaurant', 'Dim Sum House', 'Cantonese Kitchen', 'Asian Bistro', 'Noodle Bar'] },
    { type: 'japanese', names: ['Ramen Shop', 'Sushi Bar', 'Japanese Kitchen', 'Izakaya', 'Tempura House'] },
    { type: 'korean', names: ['Korean BBQ', 'Korean Kitchen', 'Kimchi House', 'Korean Grill', 'K-Food'] },
    { type: 'thai', names: ['Thai Restaurant', 'Thai Kitchen', 'Spice Garden', 'Thai Curry House', 'Bangkok Cafe'] },
    { type: 'italian', names: ['Italian Restaurant', 'Pizzeria', 'Pasta House', 'Italian Bistro', 'Trattoria'] },
    { type: 'western', names: ['Western Restaurant', 'Grill House', 'Steakhouse', 'American Diner', 'Burger Joint'] },
    { type: 'fastfood', names: ['Fast Food', 'Quick Bite', 'Express Food', 'Snack Bar', 'Food Court'] },
    { type: 'cafe', names: ['Coffee Shop', 'Cafe', 'Bistro', 'Tea House', 'Coffee Bar'] }
  ];
  
  // Generate restaurants in a radius around the center location
  const radiusKm = 5; // 5km radius
  const radiusLat = radiusKm / 111; // Approximate conversion to lat degrees
  const radiusLng = radiusKm / (111 * Math.cos(centerLocation.lat * Math.PI / 180)); // Adjust for longitude
  
  for (let i = 0; i < count; i++) {
    const typeData = restaurantTypes[Math.floor(Math.random() * restaurantTypes.length)];
    const restaurantName = typeData.names[Math.floor(Math.random() * typeData.names.length)];
    
    // Generate random position within radius
    const angle = Math.random() * 2 * Math.PI;
    const distance = Math.random() * 0.8 + 0.2; // 0.2 to 1.0 of radius
    
    const lat = centerLocation.lat + (Math.cos(angle) * radiusLat * distance);
    const lng = centerLocation.lng + (Math.sin(angle) * radiusLng * distance);
    
    restaurants.push({
      id: i + 1,
      name: `${restaurantName} ${i + 1}`,
      type: typeData.type,
      rating: Math.round((Math.random() * 1.5 + 3.5) * 10) / 10, // 3.5-5.0
      price: Math.floor(Math.random() * 4) + 1, // 1-4
      lat: lat,
      lng: lng,
      address: `Location ${i + 1}`
    });
  }
  
  return restaurants;
}

// Save to sessionStorage
function saveToLocalStorage(data) {
  try {
    const storageData = {
      restaurants: data,
      timestamp: Date.now()
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(storageData));
    console.info('💾 Saved to sessionStorage:', data.length, 'restaurants');
  } catch (error) {
    console.error('❌ Failed to save to sessionStorage:', error.message);
  }
}

// Load from sessionStorage
function loadFromLocalStorage() {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (!stored) {
      console.info('� No sessionStorage data found');
      return null;
    }
    
    const { restaurants, timestamp } = JSON.parse(stored);
    const age = Date.now() - timestamp;
    
    if (age > CACHE_DURATION) {
      console.info('⏰ sessionStorage data expired, clearing...');
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    
    console.info('🚀 Loaded from sessionStorage:', restaurants.length, 'restaurants');
    console.info('📅 Data age:', Math.round(age / (60 * 60 * 1000)), 'hours');
    return restaurants;
  } catch (error) {
    console.error('❌ Failed to load from sessionStorage:', error.message);
    sessionStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

async function fetchMapCompleteData(location, radius = 2000) {
  console.info('\n🍽️ LOADING RESTAURANTS');
  console.info('Location:', { lat: location.lat, lng: location.lng });
  
  try {
    // First try sessionStorage
    let restaurants = loadFromLocalStorage();
    
    if (!restaurants) {
      console.info('🏗️ Generating fresh restaurant data...');
      restaurants = generateRestaurantsAroundLocation(location, 50);
      saveToLocalStorage(restaurants);
      console.info('✨ Generated', restaurants.length, 'restaurants');
    }
    
    console.info('\n🎉 RESTAURANTS LOADED!');
    console.info('Total restaurants:', restaurants.length);
    
    if (restaurants.length > 0) {
      console.info('Food types:', [...new Set(restaurants.map(r => r.type))]);
      console.info('Areas covered:', [...new Set(restaurants.map(r => r.address))]);
      console.info('Sample restaurants:');
      restaurants.slice(0, 3).forEach((r, i) => {
        console.info(`  ${i + 1}. ${r.name} (${r.type}) - ${r.address}`);
      });
    }
    
    return restaurants;
    
  } catch (error) {
    console.error('❌ Failed to load restaurants:', error.message);
    // Fallback: generate minimal data
    console.info('🔄 Using minimal fallback data...');
    return generateRestaurantsAroundLocation(location, 10);
  }
}

export async function getAllRestaurants(location) {
  console.info('\n🍽️ GETTING ALL RESTAURANTS (LOCALHOST)');
  console.info('User Location:', location);
  
  try {
    const restaurants = await fetchMapCompleteData(location);
    console.info('\n✅ FINAL RESULT:');
    console.info('Total food establishments found:', restaurants.length);
    
    if (restaurants.length > 0) {
      console.info('Food types:', [...new Set(restaurants.map(r => r.type))]);
      console.info('Price ranges:', [...new Set(restaurants.map(r => r.price))]);
      console.info('Sample establishments:');
      restaurants.slice(0, 3).forEach((r, i) => {
        console.info(`  ${i + 1}. ${r.name} (${r.type}) - ${r.address}`);
      });
    }
    
    return restaurants;
  } catch (error) {
    console.error('\n❌ FAILED TO GET RESTAURANTS:', error.message);
    throw error;
  }
}

export function getDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng/2) * Math.sin(dLng/2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

export async function filterRestaurants(preferences, userLocation) {
  console.info('\n🔍 FILTERING RESTAURANTS');
  console.info('Preferences:', preferences);
  
  try {
    const restaurants = await fetchMapCompleteData(userLocation);
    console.info('Starting with', restaurants.length, 'food establishments');
    
    let filtered = [...restaurants];
    
    if (preferences.foodType && preferences.foodType !== 'any') {
      const before = filtered.length;
      filtered = filtered.filter(r => r.type === preferences.foodType);
      console.info(`Food type filter (${preferences.foodType}): ${before} → ${filtered.length}`);
    }
    
    if (preferences.budget && typeof preferences.budget === 'number') {
      const before = filtered.length;
      // Convert budget to price scale (1-4)
      const maxPriceLevel = Math.ceil(preferences.budget / 250); // $250 per level
      filtered = filtered.filter(r => r.price <= maxPriceLevel);
      console.info(`Budget filter ($${preferences.budget}): ${before} → ${filtered.length}`);
    }
    
    if (preferences.distance && typeof preferences.distance === 'number' && userLocation) {
      const maxDistanceKm = preferences.distance / 1000; // Convert meters to km
      const before = filtered.length;
      
      filtered = filtered.filter(r => {
        const distance = getDistance(userLocation.lat, userLocation.lng, r.lat, r.lng);
        return distance <= maxDistanceKm;
      });
      
      console.info(`Distance filter (${preferences.distance}m): ${before} → ${filtered.length}`);
    }
    
    console.info('\n✅ FILTERING COMPLETE:', filtered.length, 'food establishments match criteria');
    return filtered;
  } catch (error) {
    console.error('\n❌ FILTERING FAILED:', error.message);
    throw error;
  }
}

export function getUserLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      position => resolve({
        lat: position.coords.latitude,
        lng: position.coords.longitude
      }),
      error => {
        // Fallback to Central, Hong Kong
        resolve({ lat: 22.3193, lng: 114.1694 });
      }
    );
  });
}