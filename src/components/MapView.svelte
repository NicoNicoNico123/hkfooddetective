<script>
	import { onMount } from "svelte";
	import {
		allRestaurants,
		filteredRestaurants as storeFilteredRestaurants,
		userLocation,
		showPicker,
	} from "../stores/app.js";
	import { currentLanguage, translations } from "../stores/language.js";
	import {
		filterRestaurants,
		getUserLocation,
	} from "../utils/restaurants.js";
	import {
		getDistrictFromCoords,
		scrapeOpenRice,
		getAllRestaurants as getOpenRiceRestaurants,
	} from "../utils/openriceService.js";

	let lang;
	let restaurantList = [];
	let location = null;
	let mapContainer;
	let map;
	let L;
	let isPickingLocation = false;
	let locationMarker = null;
	let markers = [];

	// Security: Helper functions to prevent XSS
	function escapeHtml(text) {
		if (!text) return '';
		const div = document.createElement('div');
		div.textContent = text;
		return div.innerHTML;
	}

	function sanitizeUrl(url) {
		if (!url) return '';
		try {
			const parsed = new URL(url);
			// Only allow http and https protocols
			if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
				return url;
			}
		} catch (e) {
			// Invalid URL
		}
		return '#';
	}

	function sanitizeImageUrl(url) {
		if (!url) return '';
		// Only allow https URLs for images
		if (url.startsWith('https://')) {
			return url;
		}
		return '';
	}

	currentLanguage.subscribe((value) => (lang = value));
	allRestaurants.subscribe((value) => {
		restaurantList = value;
		if (map && L) updateMarkers();
	});
	userLocation.subscribe((value) => {
		location = value;
		if (map && L && location) updateUserLocation();
	});

	$: t = translations[lang];

	onMount(async () => {
		// Import Leaflet dynamically
		L = await import("leaflet");

		// Initialize map
		map = L.map(mapContainer).setView([22.3193, 114.1694], 13);

		// Add tile layer
		L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
			attribution: "© OpenStreetMap contributors",
		}).addTo(map);

		// Get user location and load restaurants
		await loadData();
	});

	async function loadData() {
		try {
			// Get user location (with fallback to Hong Kong Central)
			const userLoc = await getUserLocation();
			userLocation.set(userLoc);

			console.info("🗺️ Map loading OpenRice restaurants...");

			// Load restaurants using OpenRice service
			await loadOpenRiceRestaurants(userLoc);
		} catch (error) {
			console.error("Error loading data:", error);
			// Even on error, try to show some default location
			const fallbackLocation = { lat: 22.3193, lng: 114.1694 };
			userLocation.set(fallbackLocation);
		}
	}

	async function loadOpenRiceRestaurants(loc) {
		try {
			console.info("🍚 Loading restaurants from OpenRice service...");

			// Get district first
			const district = await getDistrictFromCoords(
				loc.lat,
				loc.lng,
				lang,
			);

			if (!district) {
				console.error("Could not determine district from coordinates");
				return;
			}

			console.info(`📍 Found district: ${district}`);

			// Get restaurants for this district
			const restaurants = await scrapeOpenRice(district, loc);

			console.info(
				`✅ Found ${restaurants.length} restaurants from OpenRice`,
			);

			// Format restaurants for map display
			const formattedRestaurants = restaurants.map((r) => ({
				id: r.id,
				name: r.name,
				address: r.address,
				rating: r.rating,
				price: r.price, // Keep the original price string (e.g., "$101-200")
				lat: r.latitude,
				lng: r.longitude,
				image: r.image,
				link: r.link,
				cuisine: r.cuisine,
			}));

			// Update store
			allRestaurants.set(formattedRestaurants);
			storeFilteredRestaurants.set(formattedRestaurants);

			// Update map view to show all restaurants
			if (map && formattedRestaurants.length > 0) {
				// Calculate bounds to show all restaurants
				const lats = formattedRestaurants.map((r) => r.lat);
				const lngs = formattedRestaurants.map((r) => r.lng);
				const bounds = [
					[Math.min(...lats), Math.min(...lngs)],
					[Math.max(...lats), Math.max(...lngs)],
				];

				// Fit map to show all restaurants with some padding
				map.fitBounds(bounds, { padding: [20, 20] });
				console.info("🎯 Map fitted to show all OpenRice restaurants");
			}
		} catch (error) {
			console.error("Error loading from OpenRice service:", error);
		}
	}

	function updateUserLocation() {
		if (!location || !L || !map) return;

		// Clear existing user marker if any
		if (locationMarker) {
			map.removeLayer(locationMarker);
		}

		locationMarker = L.marker([location.lat, location.lng], {
			icon: L.divIcon({
				className: "user-location-marker",
				html: '<div class="user-marker-icon">📍</div>',
				iconSize: [40, 40],
				iconAnchor: [20, 40],
			}),
		})
			.addTo(map)
			.bindPopup("你的位置 / Your Location")
			.openPopup();

		map.setView([location.lat, location.lng], 15);
	}

	function clearMarkers() {
		if (markers.length && map) {
			markers.forEach((marker) => {
				map.removeLayer(marker);
			});
		}
		markers = [];
	}

	function updateMarkers() {
		if (!restaurantList || !L || !map) return;

		// Clear existing restaurant markers
		clearMarkers();

		restaurantList.forEach((restaurant) => {
			const marker = L.marker([restaurant.lat, restaurant.lng]).addTo(
				map,
			);

			// Create richer popup content - XSS SAFE by sanitizing all user input
			const cuisineInfo = restaurant.cuisine
				? `<p style="margin: 0 0 5px 0; color: #444; font-size: 0.8em;">${escapeHtml(restaurant.cuisine)}</p>`
				: "";
			const imageUrl = sanitizeImageUrl(restaurant.image);
			const imageHtml = imageUrl
				? `<img src="${imageUrl}" alt="${escapeHtml(restaurant.name)}" style="width: 100%; height: 120px; object-fit: cover; border-radius: 8px; margin-bottom: 10px;">`
				: "";
			const sanitizedLink = sanitizeUrl(restaurant.link);
			const linkBtn = sanitizedLink && sanitizedLink !== '#'
				? `<a href="${sanitizedLink}" target="_blank" rel="noopener noreferrer" style="display: inline-block; padding: 5px 10px; background: #ff6b6b; color: white; text-decoration: none; border-radius: 4px; font-size: 0.8em;">View on OpenRice</a>`
				: "";

			const popupContent = `
        <div style="text-align: center; min-width: 220px; max-width: 280px;">
          ${imageHtml}
          <h3 style="margin: 0 0 5px 0; color: #1a1a2e;">${escapeHtml(restaurant.name)}</h3>
          ${cuisineInfo}
          <p style="margin: 0 0 10px 0; color: #666; font-size: 0.9em;">${escapeHtml(restaurant.address)}</p>
          <div style="display: flex; justify-content: space-between; margin: 10px 0;">
            <span style="color: #ffd93d;">⭐ ${escapeHtml(String(restaurant.rating))}</span>
            <span style="color: #ff6b6b; font-weight: bold;">💰 ${escapeHtml(restaurant.price || "Price N/A")}</span>
          </div>
          ${linkBtn}
        </div>
      `;

			marker.bindPopup(popupContent);
			markers.push(marker);
		});
	}

	function openPicker() {
		showPicker.set(true);
	}

	function toggleLanguage() {
		currentLanguage.set(lang === "zh" ? "en" : "zh");
	}

	async function goToMyLocation() {
		if (location && map) {
			console.info(
				"📍 Going to user location and reloading OpenRice restaurants...",
			);
			map.setView([location.lat, location.lng], 16);

			// Load fresh restaurants using OpenRice service
			await loadOpenRiceRestaurants(location);
		} else {
			// If no location stored, get fresh location
			console.info("📡 Getting fresh user location...");
			try {
				const userLoc = await getUserLocation();
				userLocation.set(userLoc);

				if (map) {
					map.setView([userLoc.lat, userLoc.lng], 16);
				}

				// Load fresh restaurants using OpenRice service
				await loadOpenRiceRestaurants(userLoc);
			} catch (error) {
				console.error("❌ Failed to get location:", error.message);
			}
		}
	}

	function toggleLocationPicker() {
		isPickingLocation = !isPickingLocation;

		if (isPickingLocation) {
			map.getContainer().style.cursor = "crosshair";
			map.on("click", onMapClick);
		} else {
			map.getContainer().style.cursor = "";
			map.off("click", onMapClick);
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
			.bindPopup("📍 新位置 / New Location")
			.openPopup();

		// Update location and reload restaurants
		userLocation.set(newLocation);

		// Use OpenRice service directly
		await loadOpenRiceRestaurants(newLocation);

		// Exit picker mode
		toggleLocationPicker();
	}

	// New function to refresh restaurants from OpenRice
	async function refreshOpenRiceRestaurants() {
		if (!location) return;

		console.info("🔄 Refreshing OpenRice restaurants...");

		// Clear current restaurants
		allRestaurants.set([]);

		// Load fresh data
		await loadOpenRiceRestaurants(location);
	}
</script>

<svelte:head>
	<link
		rel="stylesheet"
		href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
	/>
</svelte:head>

<div class="map-view">
	<div class="map-header">
		<h1 class="app-title">{t.title}</h1>
		<button class="language-btn btn-secondary" on:click={toggleLanguage}>
			{lang === "zh" ? t.english : t.chinese}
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

	<button
		class="picker-btn btn-secondary {isPickingLocation ? 'active' : ''}"
		on:click={toggleLocationPicker}
	>
		🎯
	</button>

	<button
		class="refresh-btn btn-secondary"
		on:click={refreshOpenRiceRestaurants}
	>
		🔄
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
		bottom: 120px;
		left: 20px;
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
		bottom: 180px;
		left: 20px;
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

	.refresh-btn {
		position: absolute;
		bottom: 240px;
		left: 20px;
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

	:global(.user-location-marker) {
		background: none;
		border: none;
	}

	:global(.user-marker-icon) {
		font-size: 2rem;
		text-shadow: 0 2px 5px rgba(0, 0, 0, 0.3);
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
			bottom: 100px;
			left: 15px;
			width: 45px;
			height: 45px;
		}

		.picker-btn {
			bottom: 155px;
			left: 15px;
			width: 45px;
			height: 45px;
		}

		.refresh-btn {
			bottom: 210px;
			left: 15px;
			width: 45px;
			height: 45px;
		}
	}
</style>
