<script>
	import {
		showPicker,
		userPreferences,
		allRestaurants,
		filteredRestaurants,
		selectedRestaurant,
		userLocation,
	} from "../stores/app.js";
	import { currentLanguage, translations } from "../stores/language.js";
	import { filterRestaurants } from "../utils/restaurants.js";

	// Import game components
	import WheelGame from "./games/WheelGame.svelte";
	import DiceGame from "./games/DiceGame.svelte";
	import CoinGame from "./games/CoinGame.svelte";
	import CardGame from "./games/CardGame.svelte";

	let lang;
	let prefs = {};
	let restaurants = [];
	let filtered = [];
	let location = null;
	let currentView = "preferences"; // 'preferences', 'results', 'game'
	let gameType = "";
	let isPlaying = false;
	let result = null;

	currentLanguage.subscribe((value) => (lang = value));
	userPreferences.subscribe((value) => (prefs = value));
	allRestaurants.subscribe((value) => (restaurants = value));
	filteredRestaurants.subscribe((value) => (filtered = value));
	userLocation.subscribe((value) => (location = value));

	$: t = translations[lang];

	const foodTypes = [
		"any",
		"cantonese",
		"western",
		"japanese",
		"korean",
		"thai",
		"italian",
		"fastfood",
		"cafe",
	];

	let maxBudget = 500;
	let maxDistance = 2000; // in meters

	function closePicker() {
		showPicker.set(false);
		currentView = "preferences";
		gameType = "";
		result = null;
	}

	function selectOption(category, value) {
		prefs[category] = value;
		userPreferences.set(prefs);
	}

	async function applyFilters() {
		// Update preferences with slider values
		// prefs.budget = maxBudget;
		// prefs.distance = maxDistance;
		// userPreferences.set(prefs);

		// const filtered = await filterRestaurants(prefs, location);
		// filteredRestaurants.set(filtered);
		currentView = "results";
	}

	function goToGame() {
		currentView = "game";
	}

	function selectGame(type) {
		gameType = type;
		result = null;
	}

	function playGame() {
		if (filtered.length === 0) return;

		isPlaying = true;
		result = null;

		setTimeout(() => {
			const randomIndex = Math.floor(Math.random() * filtered.length);
			result = filtered[randomIndex];
			selectedRestaurant.set(result);
			isPlaying = false;
		}, 2000);
	}

	function resetGame() {
		gameType = "";
		result = null;
		isPlaying = false;
	}

	function backToPreferences() {
		currentView = "preferences";
	}

	function backToResults() {
		currentView = "results";
		gameType = "";
		result = null;
	}
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="overlay-backdrop" on:click={closePicker}>
	<!-- svelte-ignore a11y-click-events-have-key-events -->
	<!-- svelte-ignore a11y-no-static-element-interactions -->
	<div class="picker-overlay glass-effect" on:click|stopPropagation>
		<button class="close-btn" on:click={closePicker}>×</button>

		{#if currentView === "preferences"}
			<h2 class="title">🔍 {t.preferences}</h2>

			<div class="preference-section">
				<h3>{t.foodType}</h3>
				<div class="options-grid">
					{#each foodTypes as type}
						<button
							class="option-btn {prefs.foodType === type ? 'selected' : ''}"
							on:click={() => selectOption("foodType", type)}
						>
							{t[type]}
						</button>
					{/each}
				</div>
			</div>

			<div class="preference-section">
				<h3>{t.budget} - ${maxBudget}</h3>
				<div class="slider-container">
					<input
						type="range"
						min="50"
						max="1000"
						step="50"
						bind:value={maxBudget}
						class="slider"
					/>
					<div class="slider-labels">
						<span>$50</span>
						<span>$1000</span>
					</div>
				</div>
				<input
					type="number"
					min="50"
					max="1000"
					step="10"
					bind:value={maxBudget}
					class="number-input"
					placeholder="Enter budget"
				/>
			</div>

			<div class="preference-section">
				<h3>{t.distance} - {maxDistance}m</h3>
				<div class="slider-container">
					<input
						type="range"
						min="200"
						max="5000"
						step="100"
						bind:value={maxDistance}
						class="slider"
					/>
					<div class="slider-labels">
						<span>200m</span>
						<span>5km</span>
					</div>
				</div>
				<input
					type="number"
					min="200"
					max="5000"
					step="50"
					bind:value={maxDistance}
					class="number-input"
					placeholder="Enter distance (m)"
				/>
			</div>

			<button class="btn-primary apply-btn" on:click={applyFilters}>
				🔍 搜尋餐廳
			</button>
		{:else if currentView === "results"}
			<div class="results-header">
				<button class="back-btn btn-secondary" on:click={backToPreferences}>
					← 返回
				</button>
				<h2 class="title">🎯 找到 {filtered.length} 間餐廳</h2>
			</div>

			<button class="btn-primary game-btn" on:click={goToGame}>
				🎲 開始遊戲決定
			</button>

			<div class="restaurant-list">
				{#each filtered as restaurant}
					<div class="restaurant-card">
						<div class="restaurant-info">
							<h3 class="restaurant-name">{restaurant.name}</h3>
							<p class="restaurant-address">{restaurant.address}</p>
							<div class="restaurant-meta">
								<span class="rating">⭐ {restaurant.rating}</span>
								<span class="price">💰 {restaurant.price || 'N/A'}</span>
							</div>
						</div>
					</div>
				{/each}
			</div>
		{:else if currentView === "game"}
			<div class="game-header">
				<button class="back-btn btn-secondary" on:click={backToResults}>
					← 返回
				</button>
				<h2 class="title">🎲 命運決定器</h2>
			</div>

			{#if !gameType}
				<div class="games-grid">
					<button class="game-option" on:click={() => selectGame("wheel")}>
						<div class="game-icon">🎡</div>
						<span>轉盤決定</span>
					</button>

					<button class="game-option" on:click={() => selectGame("dice")}>
						<div class="game-icon">🎲</div>
						<span>擲骰子</span>
					</button>

					<button class="game-option" on:click={() => selectGame("coin")}>
						<div class="game-icon">👑</div>
						<span>拋硬幣</span>
					</button>

					<button class="game-option" on:click={() => selectGame("cards")}>
						<div class="game-icon">🃏</div>
						<span>抽卡片</span>
					</button>
				</div>
			{:else}
				<button class="reset-btn btn-secondary" on:click={resetGame}>
					← 重新選擇
				</button>

				<div class="game-area">
					{#if gameType === "wheel"}
						<WheelGame
							restaurants={filtered}
							{isPlaying}
							{result}
							on:play={playGame}
						/>
					{:else if gameType === "dice"}
						<DiceGame
							restaurants={filtered}
							{isPlaying}
							{result}
							on:play={playGame}
						/>
					{:else if gameType === "coin"}
						<CoinGame
							restaurants={filtered}
							{isPlaying}
							{result}
							on:play={playGame}
						/>
					{:else if gameType === "cards"}
						<CardGame
							restaurants={filtered}
							{isPlaying}
							{result}
							on:selection={(event) => {
								result = event.detail.result;
								selectedRestaurant.set(result);
							}}
						/>
					{/if}

					{#if isPlaying}
						<p class="playing-text">命運決定中...</p>
					{/if}

					{#if result}
						<div class="result-card">
							<h3>🎉 命運選擇了：</h3>
							<div class="selected-restaurant">
								<h2>{result.name}</h2>
								<p>{result.address}</p>
								<div class="restaurant-details">
									<span>⭐ {result.rating}</span>
									<span>💰 {result.price || 'N/A'}</span>
								</div>
							</div>
							<button class="btn-primary" on:click={playGame}>
								🔄 再試一次
							</button>
						</div>
					{/if}
				</div>
			{/if}
		{/if}
	</div>
</div>

<style>
	.overlay-backdrop {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: rgba(0, 0, 0, 0.5);
		backdrop-filter: blur(5px);
		z-index: 2000;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 20px;
	}

	.picker-overlay {
		width: 100%;
		max-width: 500px;
		max-height: 80vh;
		overflow-y: auto;
		padding: 30px;
		position: relative;
		background: rgba(26, 26, 46, 0.95);
		border-radius: 16px;
	}

	/* Desktop: Make overlay much larger and more spacious */
	@media (min-width: 1024px) {
		.picker-overlay {
			max-width: 900px;
			max-height: 90vh;
			padding: 40px 50px;
		}
	}

	/* Large desktop: Even more space */
	@media (min-width: 1440px) {
		.picker-overlay {
			max-width: 1100px;
			padding: 50px 60px;
		}
	}

	.close-btn {
		position: absolute;
		top: 15px;
		right: 20px;
		background: none;
		border: none;
		color: white;
		font-size: 2rem;
		cursor: pointer;
		z-index: 10;
	}

	.title {
		text-align: center;
		font-size: 1.5rem;
		margin-bottom: 25px;
		background: linear-gradient(45deg, #ffd93d, #ff6b6b);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	/* Desktop: Larger titles */
	@media (min-width: 1024px) {
		.title {
			font-size: 2rem;
			margin-bottom: 35px;
		}
	}

	.results-header,
	.game-header {
		display: flex;
		align-items: center;
		gap: 15px;
		margin-bottom: 20px;
	}

	.back-btn {
		flex-shrink: 0;
	}

	.preference-section {
		margin-bottom: 25px;
	}

	.preference-section h3 {
		margin-bottom: 10px;
		color: #ffd93d;
		font-size: 1rem;
	}

	.options-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
		gap: 8px;
	}

	/* Desktop: Better spacing for food type options */
	@media (min-width: 1024px) {
		.options-grid {
			grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
			gap: 12px;
		}

		.option-btn {
			padding: 12px 16px;
			font-size: 0.9rem;
		}
	}

	.option-btn {
		padding: 8px 12px;
		border: 2px solid rgba(255, 255, 255, 0.3);
		background: rgba(255, 255, 255, 0.1);
		color: white;
		border-radius: 15px;
		cursor: pointer;
		transition: all 0.3s ease;
		font-size: 0.8rem;
	}

	.option-btn:hover {
		background: rgba(255, 255, 255, 0.2);
	}

	.option-btn.selected {
		background: linear-gradient(45deg, #ff6b6b, #ffd93d);
		border-color: #ffd93d;
		color: #1a1a2e;
		font-weight: bold;
	}

	.apply-btn,
	.game-btn {
		width: 100%;
		margin-top: 15px;
	}

	.restaurant-list {
		max-height: 300px;
		overflow-y: auto;
		margin-top: 15px;
	}

	/* Desktop: Taller restaurant list with better layout */
	@media (min-width: 1024px) {
		.restaurant-list {
			max-height: 500px;
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
			gap: 15px;
			margin-top: 25px;
		}

		.restaurant-card {
			padding: 20px;
			margin-bottom: 0;
		}

		.restaurant-name {
			font-size: 1.1rem;
		}

		.restaurant-address {
			font-size: 0.9rem;
		}

		.restaurant-meta {
			font-size: 0.9rem;
		}
	}

	.restaurant-card {
		padding: 15px;
		margin-bottom: 10px;
		background: rgba(255, 255, 255, 0.1);
		border-radius: 10px;
	}

	.restaurant-name {
		margin: 0 0 5px 0;
		color: #ffd93d;
		font-size: 1rem;
	}

	.restaurant-address {
		margin: 0 0 8px 0;
		opacity: 0.8;
		font-size: 0.8rem;
	}

	.restaurant-meta {
		display: flex;
		gap: 15px;
		font-size: 0.8rem;
	}

	.slider-container {
		margin: 10px 0;
	}

	.slider {
		width: 100%;
		height: 6px;
		border-radius: 3px;
		background: rgba(255, 255, 255, 0.2);
		outline: none;
		-webkit-appearance: none;
	}

	.slider::-webkit-slider-thumb {
		-webkit-appearance: none;
		appearance: none;
		width: 20px;
		height: 20px;
		border-radius: 50%;
		background: linear-gradient(45deg, #ff6b6b, #ffd93d);
		cursor: pointer;
	}

	.slider::-moz-range-thumb {
		width: 20px;
		height: 20px;
		border-radius: 50%;
		background: linear-gradient(45deg, #ff6b6b, #ffd93d);
		cursor: pointer;
		border: none;
	}

	.slider-labels {
		display: flex;
		justify-content: space-between;
		font-size: 0.8rem;
		opacity: 0.7;
		margin-top: 5px;
	}

	.number-input {
		width: 100%;
		padding: 8px 12px;
		margin-top: 10px;
		background: rgba(255, 255, 255, 0.1);
		border: 2px solid rgba(255, 255, 255, 0.3);
		border-radius: 10px;
		color: white;
		font-size: 0.9rem;
	}

	.number-input:focus {
		outline: none;
		border-color: #ffd93d;
	}

	.games-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 15px;
		margin-bottom: 20px;
	}

	/* Desktop: Larger game selection grid */
	@media (min-width: 1024px) {
		.games-grid {
			grid-template-columns: repeat(4, 1fr);
			gap: 25px;
			margin: 30px 0;
		}

		.game-option {
			padding: 30px 25px;
			border-radius: 20px;
		}

		.game-icon {
			font-size: 3rem;
		}
	}

	.game-option {
		background: rgba(255, 255, 255, 0.1);
		border: 2px solid rgba(255, 255, 255, 0.3);
		border-radius: 15px;
		padding: 20px;
		color: white;
		cursor: pointer;
		transition: all 0.3s ease;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
	}

	.game-option:hover {
		background: rgba(255, 255, 255, 0.2);
		transform: translateY(-2px);
	}

	.game-icon {
		font-size: 2rem;
	}

	.game-area {
		text-align: center;
	}

	.btn-primary {
		padding: 12px 20px;
		background: linear-gradient(45deg, #ff6b6b, #ffd93d);
		color: #1a1a2e;
		border: none;
		border-radius: 50px;
		font-weight: bold;
		cursor: pointer;
		transition: all 0.3s ease;
	}

	.btn-primary:hover {
		transform: translateY(-2px);
		box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
	}

	.btn-secondary {
		padding: 8px 16px;
		background: rgba(255, 255, 255, 0.1);
		color: white;
		border: 2px solid rgba(255, 255, 255, 0.3);
		border-radius: 50px;
		cursor: pointer;
		transition: all 0.3s ease;
	}

	.btn-secondary:hover {
		background: rgba(255, 255, 255, 0.2);
	}

	.reset-btn {
		margin-bottom: 20px;
	}

	.playing-text {
		color: #ffd93d;
		margin-top: 20px;
		animation: pulse 1s ease-in-out infinite;
	}

	.result-card {
		margin-top: 20px;
		padding: 20px;
		background: rgba(255, 255, 255, 0.1);
		border-radius: 10px;
	}

	.result-card h3 {
		color: #ffd93d;
		margin-bottom: 15px;
	}

	.selected-restaurant h2 {
		color: #ff6b6b;
		margin-bottom: 5px;
	}

	.restaurant-details {
		display: flex;
		justify-content: center;
		gap: 15px;
		margin: 10px 0 15px;
	}

	@keyframes pulse {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.5;
		}
	}

	@media (max-width: 768px) {
		.container {
			padding: 10px;
		}
	}
</style>
