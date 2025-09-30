<script>
	import { createEventDispatcher } from "svelte";
	import ShareableCard from "../ShareableCard.svelte";

	export let restaurants = [];
	export let isPlaying = false;
	export let result = null;

	const dispatch = createEventDispatcher();

	let gameState = 'setup'; // 'setup', 'ready', 'tossing', 'spinning', 'landing', 'stopped'
	let finalSide = 'heads';
	let flipCount = 0;
	let coinElement;
	let showShareCard = false;
	
	// Customizable options
	let headsOption = { type: 'restaurant', value: null, custom: '' };
	let tailsOption = { type: 'restaurant', value: null, custom: '' };
	let showCustomization = false;

	// Initialize default options when restaurants change
	$: if (restaurants.length > 0 && !headsOption.value && !tailsOption.value) {
		headsOption.value = restaurants[0];
		tailsOption.value = restaurants.length > 1 ? restaurants[1] : restaurants[0];
	}

	function toggleCustomization() {
		showCustomization = !showCustomization;
	}

	function selectHeadsRestaurant(restaurant) {
		headsOption = { type: 'restaurant', value: restaurant, custom: '' };
	}

	function selectTailsRestaurant(restaurant) {
		tailsOption = { type: 'restaurant', value: restaurant, custom: '' };
	}

	function setCustomHeads(event) {
		headsOption = { type: 'custom', value: null, custom: event.target.value };
	}

	function setCustomTails(event) {
		tailsOption = { type: 'custom', value: null, custom: event.target.value };
	}

	function startGame() {
		if (!getOptionText(headsOption) || !getOptionText(tailsOption)) {
			alert('Please set both heads and tails options before flipping!');
			return;
		}
		gameState = 'ready';
		showCustomization = false;
	}

	function getOptionText(option) {
		return option.type === 'custom' ? option.custom : option.value?.name || '';
	}

	function getSelectedOption(side) {
		const option = side === 'heads' ? headsOption : tailsOption;
		return {
			text: getOptionText(option),
			restaurant: option.type === 'restaurant' ? option.value : null
		};
	}

	function flipCoin() {
		if (gameState !== 'ready') return;
		
		gameState = 'tossing';
		dispatch("play");

		// Determine final result
		finalSide = Math.random() < 0.5 ? 'heads' : 'tails';
		
		// Random number of flips for realism
		flipCount = Math.floor(Math.random() * 6) + 8; // 8-13 flips

		// Tossing phase
		setTimeout(() => {
			gameState = 'spinning';
		}, 500);

		// Landing phase
		setTimeout(() => {
			gameState = 'landing';
		}, 2000);

		// Final result
		setTimeout(() => {
			gameState = 'stopped';
			// Get the selected option based on coin result
			const selectedOption = getSelectedOption(finalSide);
			result = selectedOption.restaurant || { name: selectedOption.text, custom: true };
			dispatch("selection", { result });
		}, 3000);
	}

	function resetCoin() {
		gameState = 'setup';
		finalSide = 'heads';
		flipCount = 0;
		result = null;
		showCustomization = false;
	}
</script>

{#if restaurants.length === 0}
	<div class="no-restaurants">
		<p>🍽️ No restaurants available</p>
		<p>Please adjust your filters</p>
	</div>
{:else}
	<div class="coin-game-container">
		<!-- Coin Container -->
		<div class="coin-container">
			<!-- Shadow -->
			<div class="coin-shadow {gameState === 'tossing' ? 'tossing-shadow' : ''} {gameState === 'spinning' ? 'spinning-shadow' : ''} {gameState === 'landing' ? 'landing-shadow' : ''}"></div>
			
			<!-- Main Coin -->
			<div 
				bind:this={coinElement}
				class="coin {gameState === 'tossing' ? 'tossing' : ''} {gameState === 'spinning' ? 'spinning' : ''} {gameState === 'landing' ? 'landing' : ''}"
				style="--flip-count: {flipCount}; --final-rotation: {finalSide === 'tails' ? '180deg' : '0deg'};"
			>
				<!-- Coin Sides -->
				<div class="coin-side heads">
					<div class="coin-content">
						<div class="coin-symbol">👑</div>
						<div class="coin-text">HEADS</div>
						<div class="coin-ring"></div>
					</div>
				</div>
				
				<div class="coin-side tails">
					<div class="coin-content">
						<div class="coin-symbol">🍽️</div>
						<div class="coin-text">TAILS</div>
						<div class="coin-ring"></div>
					</div>
				</div>

				<!-- Coin Glow Effect -->
				<div class="coin-glow"></div>
			</div>

			<!-- Particle Effects -->
			{#if gameState === 'tossing' || gameState === 'spinning'}
				<div class="particles">
					{#each Array(8) as _, i}
						<div class="particle" style="--delay: {i * 0.1}s; --angle: {i * 45}deg;"></div>
					{/each}
				</div>
			{/if}

			<!-- Sparkle Effects on Landing -->
			{#if gameState === 'landing' || gameState === 'stopped'}
				<div class="sparkles">
					{#each Array(6) as _, i}
						<div class="sparkle" style="--delay: {i * 0.2}s; --x: {Math.random() * 200 - 100}px; --y: {Math.random() * 200 - 100}px;">✨</div>
					{/each}
				</div>
			{/if}
		</div>

		<!-- Game Status -->
		<div class="game-status">
			{#if gameState === 'setup'}
				<div class="setup-container">
					<div class="status-text setup-text">
						⚙️ Customize your coin flip options
					</div>
					
					<div class="customization-panel">
						<!-- Heads Option -->
						<div class="option-setup">
							<h3>👑 Heads Option</h3>
							<div class="option-controls">
								<div class="restaurant-selector">
									<label>Choose Restaurant:</label>
									<select on:change={(e) => selectHeadsRestaurant(restaurants[e.target.value])}>
										<option value="">Select a restaurant</option>
										{#each restaurants as restaurant, index}
											<option value={index} selected={headsOption.value === restaurant}>
												{restaurant.name}
											</option>
										{/each}
									</select>
								</div>
								<div class="custom-input">
									<label>Or Custom Option:</label>
									<input 
										type="text" 
										placeholder="Enter custom option..." 
										value={headsOption.custom}
										on:input={setCustomHeads}
									/>
								</div>
								<div class="current-selection">
									Current: <strong>{getOptionText(headsOption) || 'Not set'}</strong>
								</div>
							</div>
						</div>

						<!-- Tails Option -->
						<div class="option-setup">
							<h3>🍽️ Tails Option</h3>
							<div class="option-controls">
								<div class="restaurant-selector">
									<label>Choose Restaurant:</label>
									<select on:change={(e) => selectTailsRestaurant(restaurants[e.target.value])}>
										<option value="">Select a restaurant</option>
										{#each restaurants as restaurant, index}
											<option value={index} selected={tailsOption.value === restaurant}>
												{restaurant.name}
											</option>
										{/each}
									</select>
								</div>
								<div class="custom-input">
									<label>Or Custom Option:</label>
									<input 
										type="text" 
										placeholder="Enter custom option..." 
										value={tailsOption.custom}
										on:input={setCustomTails}
									/>
								</div>
								<div class="current-selection">
									Current: <strong>{getOptionText(tailsOption) || 'Not set'}</strong>
								</div>
							</div>
						</div>
					</div>
				</div>
			{:else if gameState === 'ready'}
				<div class="status-text ready-text">
					🪙 Ready to flip!
				</div>
				<div class="coin-options">
					<div class="option-preview heads-preview">
						<div class="preview-icon">👑</div>
						<div class="preview-text">Heads</div>
						<div class="preview-restaurant">{getOptionText(headsOption)}</div>
					</div>
					<div class="vs-text">VS</div>
					<div class="option-preview tails-preview">
						<div class="preview-icon">🍽️</div>
						<div class="preview-text">Tails</div>
						<div class="preview-restaurant">{getOptionText(tailsOption)}</div>
					</div>
				</div>
			{:else if gameState === 'tossing'}
				<div class="status-text tossing-text">
					🚀 Tossing the coin...
				</div>
			{:else if gameState === 'spinning'}
				<div class="status-text spinning-text">
					🌪️ Spinning in the air...
				</div>
			{:else if gameState === 'landing'}
				<div class="status-text landing-text">
					⬇️ Coming down...
				</div>
			{:else if gameState === 'stopped' && result}
				<div class="result-container">
					<div class="coin-result">
						🎯 Result: <strong>{finalSide.toUpperCase()}</strong>
					</div>
					<div class="winner-announcement">
						🎉 Your choice: <strong>{result.name}</strong>
					</div>
				</div>
			{/if}
		</div>

		<!-- Result Display (Prominent Position) -->
		{#if gameState === 'stopped' && result}
			<!-- svelte-ignore a11y-click-events-have-key-events -->
			<!-- svelte-ignore a11y-no-static-element-interactions -->
			<div class="result-overlay" on:click={resetCoin}>
				<!-- svelte-ignore a11y-click-events-have-key-events -->
				<!-- svelte-ignore a11y-no-static-element-interactions -->
				<div class="result-card" on:click|stopPropagation>
					<button class="close-btn" on:click={resetCoin}>×</button>
					<div class="result-header">🪙 Coin Result!</div>
					<div class="coin-result-display">
						<div class="coin-side-result">
							{#if finalSide === 'heads'}
								<div class="side-icon">👑</div>
								<div class="side-name">HEADS</div>
							{:else}
								<div class="side-icon">🍽️</div>
								<div class="side-name">TAILS</div>
							{/if}
						</div>
					</div>
					<div class="result-restaurant">
						{#if result.image}
							<div class="restaurant-image">
								<img src={result.image} alt={result.name || result.custom} />
							</div>
						{/if}
						<div class="restaurant-name">{result.name || result.custom}</div>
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
						<button class="reset-btn" on:click={resetCoin}>
							🔄 Flip Again
						</button>
						<button class="share-btn" on:click={() => showShareCard = true}>
							📤 Share Result
						</button>
					</div>
				</div>
			</div>
		{/if}

		<!-- Game Controls -->
		{#if gameState === 'setup'}
			<div class="setup-controls">
				<button class="start-btn" on:click={startGame}>
					✅ Start Coin Flip
				</button>
			</div>
		{:else if gameState === 'ready'}
			<div class="ready-controls">
				<button class="flip-btn" on:click={flipCoin}>
					🪙 Flip the Coin!
				</button>
				<button class="customize-btn" on:click={() => gameState = 'setup'}>
					⚙️ Customize Options
				</button>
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
						gameType="coin" 
						gameResult="🪙 {finalSide.toUpperCase()}"
						on:close={() => showShareCard = false}
					/>
				</div>
			</div>
		{/if}
	</div>
{/if}

<style>
	.coin-game-container {
		padding: 20px;
		text-align: center;
		min-height: 500px;
	}

	.no-restaurants {
		text-align: center;
		padding: 40px 20px;
		color: #ffd93d;
	}

	.coin-container {
		position: relative;
		perspective: 1000px;
		margin: 40px auto;
		width: 200px;
		height: 200px;
	}

	.coin-shadow {
		position: absolute;
		bottom: -30px;
		left: 50%;
		transform: translateX(-50%);
		width: 80px;
		height: 15px;
		background: radial-gradient(ellipse, rgba(0, 0, 0, 0.3) 0%, transparent 70%);
		border-radius: 50%;
		transition: all 0.3s ease;
	}

	.coin-shadow.tossing-shadow {
		animation: shadow-shrink 0.5s ease-out;
	}

	.coin-shadow.spinning-shadow {
		width: 40px;
		opacity: 0.5;
	}

	.coin-shadow.landing-shadow {
		animation: shadow-grow 1s ease-out;
	}

	.coin {
		position: relative;
		width: 150px;
		height: 150px;
		margin: 0 auto;
		transform-style: preserve-3d;
		transition: transform 0.3s ease;
	}

	.coin.tossing {
		animation: coin-toss 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
	}

	.coin.spinning {
		animation: coin-spin 1.5s linear;
	}

	.coin.landing {
		animation: coin-land 1s cubic-bezier(0.68, -0.55, 0.265, 1.55);
	}

	.coin-side {
		position: absolute;
		width: 150px;
		height: 150px;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		backface-visibility: hidden;
		box-shadow: 
			0 10px 30px rgba(0, 0, 0, 0.3),
			inset 0 0 20px rgba(255, 255, 255, 0.2);
	}

	.coin-side.heads {
		background: linear-gradient(135deg, #ffd93d 0%, #ffed4e 50%, #ffd93d 100%);
		border: 4px solid #e6c200;
	}

	.coin-side.tails {
		background: linear-gradient(135deg, #ff6b6b 0%, #ff8e8e 50%, #ff6b6b 100%);
		border: 4px solid #e55555;
		transform: rotateY(180deg);
	}

	.coin-content {
		text-align: center;
		position: relative;
		z-index: 2;
	}

	.coin-symbol {
		font-size: 3rem;
		margin-bottom: 8px;
		filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
	}

	.coin-text {
		font-size: 0.9rem;
		font-weight: bold;
		color: #1a1a2e;
		text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
	}

	.coin-ring {
		position: absolute;
		top: 10px;
		left: 10px;
		right: 10px;
		bottom: 10px;
		border: 2px solid rgba(255, 255, 255, 0.3);
		border-radius: 50%;
		pointer-events: none;
	}

	.coin-glow {
		position: absolute;
		top: -15px;
		left: -15px;
		right: -15px;
		bottom: -15px;
		background: radial-gradient(circle, rgba(255, 217, 61, 0.4) 0%, transparent 70%);
		border-radius: 50%;
		opacity: 0;
		transition: opacity 0.3s ease;
	}

	.coin.spinning .coin-glow {
		opacity: 1;
		animation: glow-pulse 0.3s ease-in-out infinite alternate;
	}

	.particles {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 250px;
		height: 250px;
		pointer-events: none;
	}

	.particle {
		position: absolute;
		top: 50%;
		left: 50%;
		width: 4px;
		height: 4px;
		background: #ffd93d;
		border-radius: 50%;
		animation: particle-orbit 1.5s linear infinite;
		animation-delay: var(--delay);
		transform-origin: 125px 0;
	}

	.sparkles {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 200px;
		height: 200px;
		pointer-events: none;
	}

	.sparkle {
		position: absolute;
		top: 50%;
		left: 50%;
		font-size: 1.5rem;
		animation: sparkle-pop 1s ease-out;
		animation-delay: var(--delay);
		transform: translate(var(--x), var(--y));
	}

	.game-status {
		margin: 30px 0;
		min-height: 120px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	.status-text {
		font-size: 1.2rem;
		font-weight: bold;
		padding: 15px 25px;
		border-radius: 20px;
		background: rgba(255, 255, 255, 0.1);
		backdrop-filter: blur(10px);
		margin-bottom: 20px;
	}

	.ready-text {
		color: #96ceb4;
	}

	.tossing-text {
		color: #ffd93d;
		animation: pulse-glow 0.6s ease-in-out infinite alternate;
	}

	.spinning-text {
		color: #ff6b6b;
		animation: spin-text 1s linear infinite;
	}

	.landing-text {
		color: #96ceb4;
		animation: bounce-text 0.4s ease-in-out infinite alternate;
	}

	.coin-options {
		display: flex;
		align-items: stretch;
		justify-content: center;
		gap: 20px;
		margin-top: 20px;
		flex-wrap: wrap;
	}

	.option-preview {
		padding: 15px;
		border-radius: 15px;
		background: rgba(255, 255, 255, 0.1);
		backdrop-filter: blur(10px);
		border: 2px solid rgba(255, 255, 255, 0.2);
		min-width: 140px;
		flex: 1;
		max-width: 180px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
	}

	.heads-preview {
		border-color: rgba(255, 217, 61, 0.5);
	}

	.tails-preview {
		border-color: rgba(255, 107, 107, 0.5);
	}

	.preview-icon {
		font-size: 2.5rem;
		margin-bottom: 10px;
		display: block;
	}

	.preview-text {
		font-weight: bold;
		color: #ffd93d;
		margin-bottom: 8px;
		font-size: 1rem;
		display: block;
	}

	.preview-restaurant {
		font-size: 0.85rem;
		color: #ccc;
		line-height: 1.3;
		word-wrap: break-word;
		overflow-wrap: break-word;
		hyphens: auto;
	}

	.vs-text {
		font-size: 1.5rem;
		font-weight: bold;
		color: #ff6b6b;
		text-shadow: 0 0 10px rgba(255, 107, 107, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		min-width: 60px;
	}

	.result-container {
		text-align: center;
	}

	.coin-result {
		font-size: 1.1rem;
		color: #ffd93d;
		margin-bottom: 10px;
		font-weight: bold;
	}

	.winner-announcement {
		font-size: 1.3rem;
		font-weight: bold;
		color: #ff6b6b;
		padding: 20px;
		background: rgba(255, 107, 107, 0.1);
		border-radius: 15px;
		border: 2px solid rgba(255, 107, 107, 0.3);
		animation: winner-glow 2s ease-in-out infinite alternate;
	}

	/* Setup/Customization Styles */
	.setup-container {
		width: 100%;
		max-width: 600px;
		margin: 0 auto;
	}

	.setup-text {
		color: #96ceb4;
		margin-bottom: 20px;
	}

	.customization-panel {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 20px;
		margin-bottom: 20px;
	}

	.option-setup {
		background: rgba(255, 255, 255, 0.05);
		border-radius: 15px;
		padding: 20px;
		border: 2px solid rgba(255, 255, 255, 0.1);
	}

	.option-setup h3 {
		margin: 0 0 15px 0;
		color: #ffd93d;
		font-size: 1.1rem;
		text-align: center;
	}

	.option-controls {
		display: flex;
		flex-direction: column;
		gap: 15px;
	}

	.restaurant-selector,
	.custom-input {
		display: flex;
		flex-direction: column;
		gap: 5px;
	}

	.restaurant-selector label,
	.custom-input label {
		font-size: 0.9rem;
		color: #ccc;
		font-weight: bold;
	}

	.restaurant-selector select,
	.custom-input input {
		padding: 8px 12px;
		border-radius: 8px;
		border: 2px solid rgba(255, 255, 255, 0.2);
		background: rgba(26, 26, 46, 0.9);
		color: white;
		font-size: 0.9rem;
	}

	.restaurant-selector select:focus,
	.custom-input input:focus {
		outline: none;
		border-color: #ffd93d;
		background: rgba(26, 26, 46, 0.95);
	}

	/* Fix dropdown options styling */
	.restaurant-selector select option {
		background: #1a1a2e;
		color: white;
		padding: 8px 12px;
		border: none;
	}

	.restaurant-selector select option:hover,
	.restaurant-selector select option:focus {
		background: #2a2a4e;
		color: #ffd93d;
	}

	.restaurant-selector select option:checked {
		background: #ffd93d;
		color: #1a1a2e;
		font-weight: bold;
	}

	.current-selection {
		padding: 8px 12px;
		background: rgba(255, 217, 61, 0.1);
		border-radius: 8px;
		border: 1px solid rgba(255, 217, 61, 0.3);
		font-size: 0.85rem;
		color: #ffd93d;
		text-align: center;
	}

	.setup-controls {
		display: flex;
		justify-content: center;
		gap: 15px;
	}

	.ready-controls {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 15px;
	}

	.start-btn {
		background: linear-gradient(45deg, #96ceb4, #4ecdc4);
		border: none;
		padding: 15px 30px;
		border-radius: 25px;
		color: #1a1a2e;
		font-weight: bold;
		font-size: 1.1rem;
		cursor: pointer;
		transition: all 0.3s ease;
		box-shadow: 0 6px 20px rgba(150, 206, 180, 0.4);
	}

	.start-btn:hover {
		transform: translateY(-3px);
		box-shadow: 0 8px 25px rgba(150, 206, 180, 0.5);
	}

	.customize-btn {
		background: rgba(255, 255, 255, 0.1);
		border: 2px solid rgba(255, 255, 255, 0.3);
		padding: 8px 16px;
		border-radius: 15px;
		color: white;
		cursor: pointer;
		transition: all 0.3s ease;
		font-size: 0.9rem;
	}

	.customize-btn:hover {
		background: rgba(255, 255, 255, 0.2);
		border-color: rgba(255, 255, 255, 0.5);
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

	.coin-result-display {
		margin-bottom: 20px;
	}

	.coin-side-result {
		background: rgba(255, 107, 107, 0.1);
		padding: 15px 25px;
		border-radius: 15px;
		border: 2px solid rgba(255, 107, 107, 0.3);
		display: inline-block;
	}

	.side-icon {
		font-size: 2.5rem;
		margin-bottom: 8px;
	}

	.side-name {
		font-size: 1.3rem;
		font-weight: bold;
		color: #ff6b6b;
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

	.flip-btn {
		background: linear-gradient(45deg, #ff6b6b, #ffd93d);
		border: none;
		padding: 15px 30px;
		border-radius: 25px;
		color: #1a1a2e;
		font-weight: bold;
		font-size: 1.2rem;
		cursor: pointer;
		transition: all 0.3s ease;
		box-shadow: 0 6px 20px rgba(255, 107, 107, 0.4);
		margin-top: 20px;
	}

	.flip-btn:hover {
		transform: translateY(-3px);
		box-shadow: 0 8px 25px rgba(255, 107, 107, 0.5);
	}

	.reset-btn {
		background: rgba(255, 255, 255, 0.1);
		border: 2px solid rgba(255, 255, 255, 0.3);
		padding: 12px 24px;
		border-radius: 20px;
		color: white;
		cursor: pointer;
		transition: all 0.3s ease;
		font-size: 1rem;
		margin-top: 15px;
	}

	.reset-btn:hover {
		background: rgba(255, 255, 255, 0.2);
		border-color: rgba(255, 255, 255, 0.5);
		transform: translateY(-2px);
	}

	/* Animations */
	@keyframes coin-toss {
		0% { transform: translateY(0px) rotateY(0deg); }
		100% { transform: translateY(-100px) rotateY(180deg); }
	}

	@keyframes coin-spin {
		0% { transform: translateY(-100px) rotateY(0deg); }
		100% { transform: translateY(-100px) rotateY(calc(var(--flip-count) * 180deg)); }
	}

	@keyframes coin-land {
		0% { 
			transform: translateY(-100px) rotateY(calc(var(--flip-count) * 180deg)); 
		}
		70% { 
			transform: translateY(10px) rotateY(var(--final-rotation)) scale(1.1); 
		}
		85% { 
			transform: translateY(-5px) rotateY(var(--final-rotation)) scale(0.95); 
		}
		100% { 
			transform: translateY(0px) rotateY(var(--final-rotation)) scale(1); 
		}
	}

	@keyframes shadow-shrink {
		0% { width: 80px; opacity: 0.3; }
		100% { width: 40px; opacity: 0.1; }
	}

	@keyframes shadow-grow {
		0% { width: 40px; opacity: 0.1; }
		70% { width: 100px; opacity: 0.4; }
		100% { width: 80px; opacity: 0.3; }
	}

	@keyframes glow-pulse {
		0% { opacity: 0.4; }
		100% { opacity: 0.8; }
	}

	@keyframes particle-orbit {
		0% { transform: rotate(var(--angle)) translateX(125px) rotate(calc(-1 * var(--angle))); }
		100% { transform: rotate(calc(var(--angle) + 360deg)) translateX(125px) rotate(calc(-1 * (var(--angle) + 360deg))); }
	}

	@keyframes sparkle-pop {
		0% { 
			opacity: 0; 
			transform: translate(var(--x), var(--y)) scale(0); 
		}
		50% { 
			opacity: 1; 
			transform: translate(var(--x), var(--y)) scale(1.2); 
		}
		100% { 
			opacity: 0; 
			transform: translate(var(--x), var(--y)) scale(0.8); 
		}
	}

	@keyframes pulse-glow {
		0% { 
			color: #ffd93d;
			text-shadow: 0 0 10px rgba(255, 217, 61, 0.5);
		}
		100% { 
			color: #fff;
			text-shadow: 0 0 20px rgba(255, 217, 61, 0.8);
		}
	}

	@keyframes spin-text {
		0% { transform: rotate(0deg); }
		100% { transform: rotate(360deg); }
	}

	@keyframes bounce-text {
		0% { transform: translateY(0px); }
		100% { transform: translateY(-5px); }
	}

	@keyframes winner-glow {
		0% { 
			box-shadow: 0 0 20px rgba(255, 107, 107, 0.3);
		}
		100% { 
			box-shadow: 0 0 30px rgba(255, 107, 107, 0.6);
		}
	}

	/* Responsive Design */
	@media (min-width: 1024px) {
		.coin-container {
			width: 250px;
			height: 250px;
		}

		.coin {
			width: 180px;
			height: 180px;
		}

		.coin-side {
			width: 180px;
			height: 180px;
		}

		.coin-symbol {
			font-size: 3.5rem;
		}

		.coin-text {
			font-size: 1rem;
		}
	}

	@media (max-width: 768px) {
		.coin-options {
			flex-direction: column;
			gap: 15px;
			align-items: center;
		}

		.vs-text {
			font-size: 1.2rem;
			order: 1;
		}

		.option-preview {
			min-width: 200px;
			max-width: 250px;
			padding: 15px;
		}

		.preview-icon {
			font-size: 2rem;
		}

		.heads-preview {
			order: 0;
		}

		.tails-preview {
			order: 2;
		}

		.customization-panel {
			grid-template-columns: 1fr;
			gap: 15px;
		}

		.option-setup {
			padding: 15px;
		}

		.ready-controls {
			flex-direction: column;
		}
	}
</style>