<script>
  import { onMount } from 'svelte';
  import { allRestaurants, userLocation, showPicker } from '../stores/app.js';
  import { currentLanguage, translations } from '../stores/language.js';
  import { getAllRestaurants, getUserLocation } from '../utils/restaurants.js';
  
  // Import fetchMapCompleteData for direct use
  async function fetchMapCompleteData(location, radius = 2000) {
    // Use the same localStorage system as restaurants.js
    const STORAGE_KEY = 'hk-food-detective-restaurants';
    
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const { restaurants } = JSON.parse(stored);
        return restaurants;
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
    }
    
    // Fallback: call the main getAllRestaurants function
    return await getAllRestaurants(location);
  }
  
  let lang;
  let restaurantList = [];
  let location = null;
  let mapContainer;
  let map;
  let L;
  let isPickingLocation = false;
  let locationMarker = null;
  
  currentLanguage.subscribe(value => lang = value);
  allRestaurants.subscribe(value => {
    restaurantList = value;
    if (map && L) updateMarkers();
  });
  userLocation.subscribe(value => {
    location = value;
    if (map && L && location) updateUserLocation();
  });
  
  $: t = translations[lang];
  
  onMount(async () => {
    // Import Leaflet dynamically
    L = await import('leaflet');
    
    // Initialize map
    map = L.map(mapContainer).setView([22.3193, 114.1694], 13);
    
    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    
    // Get user location and load restaurants
    await loadData();
  });
  
  async function loadData() {
    try {
      // Get user location (with fallback to Hong Kong Central)
      const userLoc = await getUserLocation();
      userLocation.set(userLoc);
      
      console.info('🗺️ Map loading restaurants immediately...');
      
      // Immediately load restaurants - this will use localStorage if available
      const restaurants = await getAllRestaurants(userLoc);
      
      console.info('📍 Setting restaurants on map:', restaurants.length);
      allRestaurants.set(restaurants);
      
      // Update map view to show all restaurants
      if (map && restaurants.length > 0) {
        // Calculate bounds to show all restaurants
        const lats = restaurants.map(r => r.lat);
        const lngs = restaurants.map(r => r.lng);
        const bounds = [
          [Math.min(...lats), Math.min(...lngs)],
          [Math.max(...lats), Math.max(...lngs)]
        ];
        
        // Fit map to show all restaurants with some padding
        map.fitBounds(bounds, { padding: [20, 20] });
        console.info('🎯 Map fitted to show all restaurants');
      }
      
    } catch (error) {
      console.error('Error loading data:', error);
      // Even on error, try to show some default location
      const fallbackLocation = { lat: 22.3193, lng: 114.1694 };
      userLocation.set(fallbackLocation);
    }
  }
  
  function updateUserLocation() {
    if (!location || !L || !map) return;
    
    L.marker([location.lat, location.lng])
      .addTo(map)
      .bindPopup('你的位置 / Your Location')
      .openPopup();
    
    map.setView([location.lat, location.lng], 15);
  }
  
  function updateMarkers() {
    if (!restaurantList || !L || !map) return;
    
    restaurantList.forEach(restaurant => {
      const marker = L.marker([restaurant.lat, restaurant.lng]).addTo(map);
      
      const popupContent = `
        <div style="text-align: center; min-width: 200px;">
          <h3 style="margin: 0 0 5px 0; color: #1a1a2e;">${restaurant.name}</h3>
          <p style="margin: 0 0 10px 0; color: #666; font-size: 0.9em;">${restaurant.address}</p>
          <div style="display: flex; justify-content: space-between; margin-top: 10px;">
            <span style="color: #ffd93d;">⭐ ${restaurant.rating}</span>
            <span style="color: #ff6b6b;">💰 ${'$'.repeat(restaurant.price)}</span>
          </div>
        </div>
      `;
      
      marker.bindPopup(popupContent);
    });
  }
  
  function openPicker() {
    showPicker.set(true);
  }
  
  function toggleLanguage() {
    currentLanguage.set(lang === 'zh' ? 'en' : 'zh');
  }
  
  async function goToMyLocation() {
    if (location && map) {
      console.info('📍 Going to user location and reloading restaurants...');
      map.setView([location.lat, location.lng], 16);
      
      // Clear localStorage cache to force fresh restaurant generation
      localStorage.removeItem('hk-food-detective-restaurants');
      console.info('🗑️ Cleared restaurant cache for fresh data');
      
      // Reload restaurants around current user location
      try {
        console.info('🔄 Refreshing restaurants around user location...');
        const restaurants = await getAllRestaurants(location);
        allRestaurants.set(restaurants);
        console.info('✅ Restaurants reloaded:', restaurants.length);
      } catch (error) {
        console.error('❌ Failed to reload restaurants:', error.message);
      }
    } else {
      // If no location stored, get fresh location and load restaurants
      console.info('📡 Getting fresh user location...');
      try {
        const userLoc = await getUserLocation();
        userLocation.set(userLoc);
        
        if (map) {
          map.setView([userLoc.lat, userLoc.lng], 16);
        }
        
        // Clear cache and load restaurants around new location
        localStorage.removeItem('hk-food-detective-restaurants');
        const restaurants = await getAllRestaurants(userLoc);
        allRestaurants.set(restaurants);
        console.info('✅ Fresh location and restaurants loaded');
      } catch (error) {
        console.error('❌ Failed to get location:', error.message);
      }
    }
  }
  
  function toggleLocationPicker() {
    isPickingLocation = !isPickingLocation;
    
    if (isPickingLocation) {
      map.getContainer().style.cursor = 'crosshair';
      map.on('click', onMapClick);
    } else {
      map.getContainer().style.cursor = '';
      map.off('click', onMapClick);
    }
  }
  
  async function onMapClick(e) {
    if (!isPickingLocation) return;
    
    const newLocation = { lat: e.latlng.lat, lng: e.latlng.lng };
    
    // Remove old location marker
    if (locationMarker) {
      map.removeLayer(locationMarker);
    }
    
    // Add new location marker
    locationMarker = L.marker([newLocation.lat, newLocation.lng])
      .addTo(map)
      .bindPopup('📍 新位置 / New Location')
      .openPopup();
    
    // Update location and reload restaurants
    userLocation.set(newLocation);
    
    try {
      const restaurants = await getAllRestaurants(newLocation);
      allRestaurants.set(restaurants);
    } catch (error) {
      console.error('Error loading restaurants for new location:', error);
    }
    
    // Exit picker mode
    toggleLocationPicker();
  }
</script>

<svelte:head>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
</svelte:head>

<div class="map-view">
  <div class="map-header">
    <h1 class="app-title">{t.title}</h1>
    <button class="language-btn btn-secondary" on:click={toggleLanguage}>
      {lang === 'zh' ? t.english : t.chinese}
    </button>
  </div>
  
  <div class="map-container">
    <div bind:this={mapContainer} class="map"></div>
  </div>
  
  <button class="search-btn btn-primary" on:click={openPicker}>
    🔍 {t.startDetective}
  </button>
  
  <button class="location-btn btn-secondary" on:click={goToMyLocation}>
    📍
  </button>
  
  <button class="picker-btn btn-secondary {isPickingLocation ? 'active' : ''}" on:click={toggleLocationPicker}>
    🎯
  </button>
  
  <div class="map-info glass-effect">
    <p>📍 {restaurantList.length} 間餐廳附近</p>
  </div>
</div>

<style>
  .map-view {
    height: 100vh;
    position: relative;
  }
  
  .map-header {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px;
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(10px);
    z-index: 1000;
  }
  
  .app-title {
    font-size: 1.5rem;
    margin: 0;
    background: linear-gradient(45deg, #ffd93d, #ff6b6b);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    font-weight: bold;
  }
  
  .map-container {
    width: 100%;
    height: 100%;
  }
  
  .map {
    width: 100%;
    height: 100%;
  }
  
  .search-btn {
    position: absolute;
    bottom: 100px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1000;
    font-size: 1.1rem;
    padding: 15px 30px;
    box-shadow: 0 8px 25px rgba(255, 107, 107, 0.4);
  }
  
  .location-btn {
    position: absolute;
    bottom: 100px;
    right: 20px;
    z-index: 1000;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.2rem;
    padding: 0;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  }
  
  .picker-btn {
    position: absolute;
    bottom: 160px;
    right: 20px;
    z-index: 1000;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.2rem;
    padding: 0;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
    transition: all 0.3s ease;
  }
  
  .picker-btn.active {
    background: linear-gradient(45deg, #ff6b6b, #ffd93d);
    color: #1a1a2e;
    transform: scale(1.1);
  }
  
  .map-info {
    position: absolute;
    bottom: 20px;
    left: 20px;
    right: 20px;
    padding: 10px 15px;
    text-align: center;
    z-index: 1000;
  }
  
  .map-info p {
    margin: 0;
    font-size: 0.9rem;
  }
  
  :global(.leaflet-popup-content-wrapper) {
    border-radius: 10px;
  }
  
  :global(.leaflet-popup-content) {
    margin: 10px;
  }
  
  @media (max-width: 768px) {
    .map-header {
      padding: 15px;
    }
    
    .app-title {
      font-size: 1.2rem;
    }
    
    .search-btn {
      bottom: 80px;
      padding: 12px 25px;
      font-size: 1rem;
    }
    
    .location-btn {
      bottom: 80px;
      width: 45px;
      height: 45px;
    }
    
    .picker-btn {
      bottom: 135px;
      width: 45px;
      height: 45px;
    }
  }
</style>