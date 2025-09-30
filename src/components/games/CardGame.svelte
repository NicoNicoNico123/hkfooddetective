<script>
	import { createEventDispatcher } from "svelte";
	import ShareableCard from "../ShareableCard.svelte";

	export let restaurants = [];
	export let isPlaying = false;
	export let result = null;

	const dispatch = createEventDispatcher();

	let gameState = 'initial'; // 'initial', 'shuffling', 'dealing', 'selectable', 'selected'
	let cardCount = Math.min(restaurants.length, 8); // Limit for better display
	let shuffledRestaurants = [];
	let selectedIndex = null;
	let deckCards = [];
	let dealtCards = [];
	let showShareCard = false;

	// Initialize deck cards for animation
	function initializeDeck() {
		deckCards = Array(20).fill(null).map((_, i) => ({
			id: i,
			delay: i * 50,
			rotation: Math.random() * 10 - 5
		}));
	}

	function startGame() {
		gameState = 'shuffling';
		selectedIndex = null;
		result = null;
		
		// Initialize deck
		initializeDeck();
		
		// Shuffle restaurants
		shuffledRestaurants = [...restaurants]
			.sort(() => Math.random() - 0.5)
			.slice(0, cardCount);

		// Start shuffling animation
		setTimeout(() => {
			gameState = 'dealing';
			dealCards();
		}, 2000);
	}

	function dealCards() {
		dealtCards = [];
		
		// Deal cards one by one with animation
		shuffledRestaurants.forEach((restaurant, index) => {
			setTimeout(() => {
				dealtCards = [...dealtCards, { restaurant, index, dealt: true }];
				
				// After all cards are dealt, make them selectable
				if (index === shuffledRestaurants.length - 1) {
					setTimeout(() => {
						gameState = 'selectable';
					}, 500);
				}
			}, index * 200);
		});
	}

	function selectCard(restaurant, index) {
		if (gameState !== 'selectable') return;

		result = restaurant;
		gameState = 'selected';
		selectedIndex = index;

		// Notify parent component
		dispatch("selection", { result });
	}

	function resetGame() {
		gameState = 'initial';
		result = null;
		selectedIndex = null;
		dealtCards = [];
		deckCards = [];
	}
</script>

{#if restaurants.length === 0}
	<div class="no-restaurants">
		<p>🍽️ No restaurants available</p>
		<p>Please adjust your filters</p>
	</div>
{:else}
	<div class="card-game-container">
		<!-- Deck area for shuffling animation -->
		{#if gameState === 'shuffling'}
			<div class="deck-area">
				<div class="deck-title">🃏 Shuffling the deck...</div>
				<div class="deck-container">
					{#each deckCards as card}
						<div 
							class="deck-card shuffling"
							style="--delay: {card.delay}ms; --rotation: {card.rotation}deg;"
						>
							🃏
						</div>
					{/each}
				</div>
			</div>
		{/if}

		<!-- Dealing and selection area -->
		{#if gameState === 'dealing' || gameState === 'selectable' || gameState === 'selected'}
			<div class="game-area">
				<div class="game-title">
					{#if gameState === 'dealing'}
						🎴 Dealing your cards...
					{:else if gameState === 'selectable'}
						✨ Pick a card to reveal your restaurant!
					{:else}
						🎉 Your destiny is revealed!
					{/if}
				</div>
				
				<div class="cards-grid">
					{#each dealtCards as cardData, index}
						<button
							class="game-card {gameState === 'selectable' ? 'selectable' : ''} {selectedIndex === index ? 'selected' : ''}"
							class:dealing={gameState === 'dealing'}
							on:click={() => selectCard(cardData.restaurant, index)}
							style="--deal-delay: {index * 200}ms;"
						>
							<div class="card-inner">
								<!-- Card Back (default view) -->
								<div class="card-face card-back">
									<div class="card-pattern">🃏</div>
									<div class="card-text">?</div>
								</div>
								
								<!-- Card Front (revealed restaurant) -->
								<div class="card-face card-front">
									<div class="restaurant-reveal">
										<div class="restaurant-icon">🍽️</div>
										<div class="restaurant-name">{cardData.restaurant.name}</div>
										<div class="restaurant-details">
											<span>⭐ {cardData.restaurant.rating}</span>
											<span>💰 {cardData.restaurant.price || 'N/A'}</span>
										</div>
									</div>
								</div>
							</div>
						</button>
					{/each}
				</div>
			</div>
		{/if}

		<!-- Initial state -->
		{#if gameState === 'initial'}
			<div class="initial-state">
				<div class="deck-preview">
					<div class="preview-card card-1">🃏</div>
					<div class="preview-card card-2">🃏</div>
					<div class="preview-card card-3">🃏</div>
				</div>
				<button class="start-btn" on:click={startGame}>
					🎮 Shuffle & Deal Cards
				</button>
				<p class="instruction">Ready to let fate decide your meal?</p>
			</div>
		{/if}

		<!-- Result Display (Prominent Position) -->
		{#if result && gameState === 'selected'}
			<!-- svelte-ignore a11y-click-events-have-key-events -->
			<!-- svelte-ignore a11y-no-static-element-interactions -->
			<div class="result-overlay" on:click={resetGame}>
				<!-- svelte-ignore a11y-click-events-have-key-events -->
				<!-- svelte-ignore a11y-no-static-element-interactions -->
				<div class="result-card" on:click|stopPropagation>
					<button class="close-btn" on:click={resetGame}>×</button>
					<div class="result-header">🃏 Card Revealed!</div>
					<div class="card-result-display">
						<div class="card-icon">🍽️</div>
					</div>
					<div class="result-restaurant">
						{#if result.image}
							<div class="restaurant-image">
								<img src={result.image} alt={result.name} />
							</div>
						{/if}
						<div class="restaurant-name">{result.name}</div>
						{#if result.address}
							<div class="restaurant-address">{result.address}</div>
						{/if}
						{#if result.rating}
							<div class="restaurant-details">
								<span>⭐ {result.rating}</span>
								{#if result.price}
									<span>💰 {result.price}</span>
								{/if}
							</div>
						{/if}
					</div>
					<div class="result-actions">
						<button class="play-again-btn" on:click={resetGame}>
							🔄 Draw Again
						</button>
						<button class="share-btn" on:click={() => showShareCard = true}>
							📤 Share Result
						</button>
					</div>
				</div>
			</div>
		{/if}

		<!-- Shareable Card Modal -->
		{#if showShareCard && result}
			<!-- svelte-ignore a11y-click-events-have-key-events -->
			<!-- svelte-ignore a11y-no-static-element-interactions -->
			<div class="share-modal-overlay" on:click={() => showShareCard = false}>
				<!-- svelte-ignore a11y-click-events-have-key-events -->
				<!-- svelte-ignore a11y-no-static-element-interactions -->
				<div class="share-modal" on:click|stopPropagation>
					<ShareableCard 
						{result} 
						gameType="cards" 
						gameResult="🃏 Card Revealed!"
						on:close={() => showShareCard = false}
					/>
				</div>
			</div>
		{/if}
	</div>
{/if}

<style>
	.card-game-container {
		padding: 20px;
		text-align: center;
		min-height: 400px;
	}

	/* Desktop: More spacious container */
	@media (min-width: 1024px) {
		.card-game-container {
			padding: 30px 40px;
			min-height: 500px;
		}
	}

	.no-restaurants {
		text-align: center;
		padding: 40px 20px;
		color: #ffd93d;
	}

	.no-restaurants p {
		margin: 10px 0;
	}

	/* Initial State */
	.initial-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 30px;
		padding: 40px 20px;
	}

	.deck-preview {
		position: relative;
		width: 120px;
		height: 160px;
	}

	.preview-card {
		position: absolute;
		width: 80px;
		height: 120px;
		background: linear-gradient(135deg, #fff, #f0f0f0);
		border-radius: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 2rem;
		box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
		border: 2px solid #ddd;
	}

	.card-1 {
		top: 0;
		left: 20px;
		transform: rotate(-5deg);
		z-index: 3;
	}

	.card-2 {
		top: 10px;
		left: 10px;
		transform: rotate(0deg);
		z-index: 2;
	}

	.card-3 {
		top: 20px;
		left: 0;
		transform: rotate(5deg);
		z-index: 1;
	}

	.start-btn {
		background: linear-gradient(45deg, #ff6b6b, #ffd93d);
		border: none;
		padding: 15px 30px;
		border-radius: 25px;
		color: #1a1a2e;
		font-weight: bold;
		font-size: 1.1rem;
		cursor: pointer;
		transition: all 0.3s ease;
		box-shadow: 0 4px 15px rgba(255, 107, 107, 0.3);
	}

	.start-btn:hover {
		transform: translateY(-2px);
		box-shadow: 0 6px 20px rgba(255, 107, 107, 0.4);
	}

	.instruction {
		color: #ffd93d;
		font-size: 1rem;
		margin: 0;
	}

	/* Shuffling Animation */
	.deck-area {
		padding: 40px 20px;
	}

	.deck-title {
		color: #ffd93d;
		font-size: 1.3rem;
		margin-bottom: 30px;
		font-weight: bold;
	}

	.deck-container {
		position: relative;
		width: 200px;
		height: 200px;
		margin: 0 auto;
	}

	.deck-card {
		position: absolute;
		width: 60px;
		height: 90px;
		background: linear-gradient(135deg, #fff, #f0f0f0);
		border-radius: 8px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 1.5rem;
		box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
		border: 2px solid #ddd;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
	}

	.deck-card.shuffling {
		animation: shuffle-deck 2s ease-in-out infinite;
		animation-delay: var(--delay);
	}

	@keyframes shuffle-deck {
		0%, 100% {
			transform: translate(-50%, -50%) rotate(var(--rotation)) scale(1);
		}
		25% {
			transform: translate(-50%, -80%) rotate(calc(var(--rotation) + 15deg)) scale(1.1);
		}
		50% {
			transform: translate(-30%, -50%) rotate(calc(var(--rotation) - 10deg)) scale(0.9);
		}
		75% {
			transform: translate(-70%, -30%) rotate(calc(var(--rotation) + 20deg)) scale(1.05);
		}
	}

	/* Game Area */
	.game-area {
		padding: 20px;
	}

	.game-title {
		color: #ffd93d;
		font-size: 1.2rem;
		margin-bottom: 30px;
		font-weight: bold;
	}

	.cards-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
		gap: 20px;
		max-width: 600px;
		margin: 0 auto;
		padding: 20px;
	}

	/* Desktop: Larger cards grid with more space */
	@media (min-width: 1024px) {
		.cards-grid {
			grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
			gap: 30px;
			max-width: 800px;
			padding: 30px;
		}

		.game-card {
			width: 150px;
			height: 200px;
		}

		.restaurant-name {
			font-size: 1rem;
		}

		.restaurant-details {
			font-size: 0.9rem;
		}
	}

	.game-card {
		background: none;
		border: none;
		cursor: pointer;
		perspective: 1000px;
		width: 120px;
		height: 160px;
		margin: 0 auto;
	}

	.game-card.dealing {
		animation: deal-card 0.6s ease-out;
		animation-delay: var(--deal-delay);
		animation-fill-mode: both;
	}

	.card-inner {
		width: 100%;
		height: 100%;
		position: relative;
		transform-style: preserve-3d;
		transition: transform 0.6s;
	}

	.card-face {
		position: absolute;
		width: 100%;
		height: 100%;
		backface-visibility: hidden;
		border-radius: 12px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
		border: 2px solid #ddd;
	}

	.card-back {
		background: linear-gradient(135deg, #4a90e2, #357abd);
		color: white;
		padding: 20px;
		text-align: center;
		/* This is the default face (rotateY(0deg)) */
	}

	.card-front {
		background: linear-gradient(135deg, #fff, #f8f8f8);
		/* This face is rotated 180deg initially so it's hidden */
		transform: rotateY(180deg);
	}

	.card-pattern {
		font-size: 2.5rem;
		margin-bottom: 10px;
	}

	.card-text {
		font-size: 1.5rem;
		font-weight: bold;
	}

	.restaurant-reveal {
		color: #1a1a2e;
		padding: 15px;
		text-align: center;
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	.restaurant-icon {
		font-size: 2rem;
		margin-bottom: 8px;
	}

	.restaurant-name {
		font-size: 0.9rem;
		font-weight: bold;
		margin-bottom: 10px;
		line-height: 1.2;
		overflow: hidden;
		text-overflow: ellipsis;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
	}

	.restaurant-details {
		display: flex;
		justify-content: space-around;
		font-size: 0.8rem;
		gap: 10px;
	}

	.restaurant-details span {
		background: rgba(255, 107, 107, 0.1);
		padding: 4px 8px;
		border-radius: 12px;
		border: 1px solid rgba(255, 107, 107, 0.3);
	}

	/* Card States */
	.game-card.selectable .card-back {
		border-color: #ffd93d;
		box-shadow: 0 8px 25px rgba(255, 217, 61, 0.3);
		transform: translateY(-5px);
	}

	.game-card.selectable:hover .card-back {
		background: linear-gradient(135deg, #5ba0f2, #4080cd);
		box-shadow: 0 12px 30px rgba(255, 217, 61, 0.5);
		transform: translateY(-8px);
	}

	/* When selected, flip the entire card to show the front face */
	.game-card.selected .card-inner {
		transform: rotateY(180deg);
	}

	/* Style the revealed restaurant card */
	.game-card.selected .card-front {
		border-color: #ff6b6b;
		box-shadow: 0 12px 30px rgba(255, 107, 107, 0.5);
	}

	/* Animations */
	@keyframes deal-card {
		0% {
			opacity: 0;
			transform: translateY(-100px) rotate(180deg) scale(0.5);
		}
		50% {
			opacity: 0.7;
			transform: translateY(-20px) rotate(10deg) scale(0.8);
		}
		100% {
			opacity: 1;
			transform: translateY(0) rotate(0deg) scale(1);
		}
	}

	/* Result Area */
	.result-area {
		margin-top: 30px;
	}

	.play-again-btn {
		background: rgba(255, 255, 255, 0.1);
		border: 2px solid rgba(255, 255, 255, 0.3);
		padding: 12px 24px;
		border-radius: 20px;
		color: white;
		cursor: pointer;
		transition: all 0.3s ease;
		font-size: 1rem;
	}

	.play-again-btn:hover {
		background: rgba(255, 255, 255, 0.2);
		border-color: rgba(255, 255, 255, 0.5);
		transform: translateY(-2px);
	}

	/* Result Overlay Styles */
	.result-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.4);
		backdrop-filter: blur(8px);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		animation: fadeIn 0.5s ease-out;
		cursor: pointer;
	}

	.result-card {
		background: linear-gradient(135deg, rgba(26, 26, 46, 0.95), rgba(22, 33, 62, 0.95));
		border-radius: 20px;
		padding: 40px;
		text-align: center;
		max-width: 400px;
		width: 90%;
		border: 3px solid #ffd93d;
		box-shadow: 
			0 20px 60px rgba(0, 0, 0, 0.5),
			0 0 40px rgba(255, 217, 61, 0.3);
		animation: slideUp 0.6s ease-out;
		position: relative;
		cursor: default;
	}

	.close-btn {
		position: absolute;
		top: 15px;
		right: 20px;
		background: rgba(255, 255, 255, 0.1);
		border: 2px solid rgba(255, 255, 255, 0.3);
		border-radius: 50%;
		width: 40px;
		height: 40px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: white;
		font-size: 1.5rem;
		cursor: pointer;
		transition: all 0.3s ease;
		z-index: 10;
	}

	.close-btn:hover {
		background: rgba(255, 255, 255, 0.2);
		border-color: rgba(255, 255, 255, 0.5);
		transform: scale(1.1);
	}

	.result-header {
		font-size: 2rem;
		font-weight: bold;
		color: #ffd93d;
		margin-bottom: 20px;
		text-shadow: 0 0 20px rgba(255, 217, 61, 0.5);
	}

	.card-result-display {
		margin-bottom: 20px;
	}

	.card-icon {
		font-size: 3rem;
		margin-bottom: 10px;
	}

	.restaurant-name {
		font-size: 1.8rem;
		font-weight: bold;
		color: #ff6b6b;
		margin-bottom: 10px;
		line-height: 1.2;
	}

	.restaurant-address {
		font-size: 1rem;
		color: #ccc;
		margin-bottom: 15px;
		opacity: 0.9;
	}

	.restaurant-details {
		display: flex;
		justify-content: center;
		gap: 20px;
		margin-bottom: 25px;
		font-size: 1.1rem;
	}

	.restaurant-details span {
		background: rgba(255, 107, 107, 0.1);
		padding: 8px 16px;
		border-radius: 15px;
		border: 2px solid rgba(255, 107, 107, 0.3);
		color: #ff6b6b;
		font-weight: bold;
	}

	.restaurant-image {
		margin-bottom: 20px;
		border-radius: 15px;
		overflow: hidden;
		box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
		border: 3px solid rgba(255, 217, 61, 0.3);
	}

	.restaurant-image img {
		width: 100%;
		height: 200px;
		object-fit: cover;
		display: block;
		transition: transform 0.3s ease;
	}

	.restaurant-image:hover img {
		transform: scale(1.05);
	}

	@keyframes fadeIn {
		from { opacity: 0; }
		to { opacity: 1; }
	}

	@keyframes slideUp {
		from { 
			opacity: 0;
			transform: translateY(50px) scale(0.9);
		}
		to { 
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	/* Responsive Design */
	@media (max-width: 768px) {
		.cards-grid {
			grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
			gap: 15px;
			padding: 15px;
		}

		.game-card {
			width: 100px;
			height: 140px;
		}

		.restaurant-name {
			font-size: 0.8rem;
		}

		.restaurant-details {
			font-size: 0.7rem;
		}

		.deck-container {
			width: 150px;
			height: 150px;
		}

		.deck-card {
			width: 50px;
			height: 75px;
			font-size: 1.2rem;
		}

		.result-actions {
			display: flex;
			gap: 15px;
			justify-content: center;
			flex-wrap: wrap;
		}

		.share-btn {
			background: linear-gradient(45deg, #4ecdc4, #96ceb4);
			border: none;
			padding: 12px 24px;
			border-radius: 20px;
			color: #1a1a2e;
			cursor: pointer;
			transition: all 0.3s ease;
			font-size: 1rem;
			font-weight: bold;
		}

		.share-btn:hover {
			transform: translateY(-2px);
			box-shadow: 0 6px 20px rgba(78, 205, 196, 0.4);
		}

		.share-modal-overlay {
			position: fixed;
			top: 0;
			left: 0;
			right: 0;
			bottom: 0;
			background: rgba(0, 0, 0, 0.8);
			backdrop-filter: blur(10px);
			display: flex;
			align-items: center;
			justify-content: center;
			z-index: 2000;
			padding: 20px;
			cursor: pointer;
		}

		.share-modal {
			cursor: default;
		}
	}
</style>