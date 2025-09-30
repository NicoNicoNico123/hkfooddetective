<script>
	import { createEventDispatcher, onMount } from "svelte";
	import ShareableCard from "../ShareableCard.svelte";

	export let restaurants = [];
	export let isPlaying = false;
	export let result = null;

	const dispatch = createEventDispatcher();

	let gameState = 'setup'; // 'setup', 'ready', 'rolling', 'bouncing', 'stopped'
	let diceValue = 1;
	let finalValue = 1;
	let rollInterval;
	let diceElement;
	let showShareCard = false;
	
	// Customizable dice options (6 sides)
	let diceOptions = [
		{ type: 'restaurant', value: null, custom: '' },
		{ type: 'restaurant', value: null, custom: '' },
		{ type: 'restaurant', value: null, custom: '' },
		{ type: 'restaurant', value: null, custom: '' },
		{ type: 'restaurant', value: null, custom: '' },
		{ type: 'restaurant', value: null, custom: '' }
	];

	// Initialize default options when restaurants change
	$: if (restaurants.length > 0 && !diceOptions.some(opt => opt.value || opt.custom)) {
		diceOptions = diceOptions.map((_, index) => ({
			type: 'restaurant',
			value: restaurants[index % restaurants.length] || null,
			custom: ''
		}));
	}

	function selectRestaurantForSide(sideIndex, restaurant) {
		diceOptions[sideIndex] = { type: 'restaurant', value: restaurant, custom: '' };
		diceOptions = [...diceOptions]; // Trigger reactivity
	}

	function setCustomOption(sideIndex, event) {
		diceOptions[sideIndex] = { type: 'custom', value: null, custom: event.target.value };
		diceOptions = [...diceOptions]; // Trigger reactivity
	}

	function getOptionText(option) {
		return option.type === 'custom' ? option.custom : option.value?.name || '';
	}

	function useDefaultOptions() {
		diceOptions = diceOptions.map((_, index) => ({
			type: 'restaurant',
			value: restaurants[index % restaurants.length] || null,
			custom: ''
		}));
	}

	function startGame() {
		const hasAllOptions = diceOptions.every(opt => getOptionText(opt));
		if (!hasAllOptions) {
			alert('Please set all 6 dice options before rolling!');
			return;
		}
		gameState = 'ready';
	}

	// Dice face patterns
	const diceFaces = {
		1: [{ x: 50, y: 50 }],
		2: [{ x: 25, y: 25 }, { x: 75, y: 75 }],
		3: [{ x: 25, y: 25 }, { x: 50, y: 50 }, { x: 75, y: 75 }],
		4: [{ x: 25, y: 25 }, { x: 75, y: 25 }, { x: 25, y: 75 }, { x: 75, y: 75 }],
		5: [{ x: 25, y: 25 }, { x: 75, y: 25 }, { x: 50, y: 50 }, { x: 25, y: 75 }, { x: 75, y: 75 }],
		6: [{ x: 25, y: 25 }, { x: 75, y: 25 }, { x: 25, y: 50 }, { x: 75, y: 50 }, { x: 25, y: 75 }, { x: 75, y: 75 }]
	};

	function rollDice() {
		if (gameState !== 'ready') return;
		
		gameState = 'rolling';
		dispatch("play");

		// Generate final result
		finalValue = Math.floor(Math.random() * 6) + 1;

		// Fast rolling animation
		rollInterval = setInterval(() => {
			diceValue = Math.floor(Math.random() * 6) + 1;
		}, 80);

		// Stop rolling and start bouncing
		setTimeout(() => {
			clearInterval(rollInterval);
			diceValue = finalValue;
			gameState = 'bouncing';
		}, 1500);

		// Final stop
		setTimeout(() => {
			gameState = 'stopped';
			// Get the selected option based on dice value
			const selectedOption = diceOptions[finalValue - 1];
			result = selectedOption.value || { name: selectedOption.custom, custom: true };
			dispatch("selection", { result });
		}, 2500);
	}

	function resetDice() {
		gameState = 'setup';
		diceValue = 1;
		finalValue = 1;
		result = null;
		if (rollInterval) {
			clearInterval(rollInterval);
			rollInterval = null;
		}
	}

	onMount(() => {
		return () => {
			if (rollInterval) clearInterval(rollInterval);
		};
	});
</script>

{#if restaurants.length === 0}
	<div class="no-restaurants">
		<p>🍽️ No restaurants available</p>
		<p>Please adjust your filters</p>
	</div>
{:else}
	<div class="dice-game-container">
		<!-- Dice Container -->
		<div class="dice-container">
			<!-- Shadow -->
			<div class="dice-shadow {gameState === 'rolling' ? 'rolling-shadow' : ''} {gameState === 'bouncing' ? 'bouncing-shadow' : ''}"></div>
			
			<!-- Main Dice -->
			<div 
				bind:this={diceElement}
				class="dice {gameState === 'rolling' ? 'rolling' : ''} {gameState === 'bouncing' ? 'bouncing' : ''} {gameState === 'stopped' ? 'stopped' : ''}"
			>
				<!-- Dice Faces -->
				<div class="dice-face front">
					{#each diceFaces[diceValue] as dot}
						<div class="dot" style="left: {dot.x}%; top: {dot.y}%;"></div>
					{/each}
				</div>
				
				<div class="dice-face back">
					{#each diceFaces[7 - diceValue] as dot}
						<div class="dot" style="left: {dot.x}%; top: {dot.y}%;"></div>
					{/each}
				</div>
				
				<div class="dice-face right">
					{#each diceFaces[((diceValue + 1) % 6) + 1] as dot}
						<div class="dot" style="left: {dot.x}%; top: {dot.y}%;"></div>
					{/each}
				</div>
				
				<div class="dice-face left">
					{#each diceFaces[((diceValue + 3) % 6) + 1] as dot}
						<div class="dot" style="left: {dot.x}%; top: {dot.y}%;"></div>
					{/each}
				</div>
				
				<div class="dice-face top">
					{#each diceFaces[((diceValue + 2) % 6) + 1] as dot}
						<div class="dot" style="left: {dot.x}%; top: {dot.y}%;"></div>
					{/each}
				</div>
				
				<div class="dice-face bottom">
					{#each diceFaces[((diceValue + 4) % 6) + 1] as dot}
						<div class="dot" style="left: {dot.x}%; top: {dot.y}%;"></div>
					{/each}
				</div>

				<!-- Dice Glow Effect -->
				<div class="dice-glow"></div>
			</div>

			<!-- Particle Effects -->
			{#if gameState === 'rolling'}
				<div class="particles">
					{#each Array(6) as _, i}
						<div class="particle" style="--delay: {i * 0.1}s; --angle: {i * 60}deg;"></div>
					{/each}
				</div>
			{/if}
		</div>

		<!-- Game Status -->
		<div class="game-status">
			{#if gameState === 'setup'}
				<div class="setup-container">
					<div class="status-text setup-text">
						⚙️ Customize your dice options (6 sides)
					</div>
					
					<div class="dice-customization">
						<div class="quick-setup">
							<button class="default-btn" on:click={useDefaultOptions}>
								🎯 Use Restaurant List
							</button>
							<p class="help-text">Or customize each side individually:</p>
						</div>

						<div class="dice-options-grid">
							{#each diceOptions as option, index}
								<div class="dice-option-setup">
									<h4>Side {index + 1}</h4>
									<div class="dice-dots">
										{#each diceFaces[index + 1] as dot}
											<div class="mini-dot" style="left: {dot.x}%; top: {dot.y}%;"></div>
										{/each}
									</div>
									<div class="option-controls">
										<div class="restaurant-selector">
											<select on:change={(e) => selectRestaurantForSide(index, restaurants[e.target.value])}>
												<option value="">Select restaurant</option>
												{#each restaurants as restaurant, rIndex}
													<option value={rIndex} selected={option.value === restaurant}>
														{restaurant.name}
													</option>
												{/each}
											</select>
										</div>
										<div class="custom-input">
											<input 
												type="text" 
												placeholder="Or custom option..." 
												value={option.custom}
												on:input={(e) => setCustomOption(index, e)}
											/>
										</div>
										<div class="current-selection">
											{getOptionText(option) || 'Not set'}
										</div>
									</div>
								</div>
							{/each}
						</div>
					</div>
				</div>
			{:else if gameState === 'ready'}
				<div class="status-text ready-text">
					🎲 Ready to roll!
				</div>
				<div class="dice-preview">
					<div class="preview-options">
						{#each diceOptions as option, index}
							<div class="preview-option">
								<span class="preview-number">{index + 1}</span>
								<span class="preview-text">{getOptionText(option)}</span>
							</div>
						{/each}
					</div>
				</div>
			{:else if gameState === 'rolling'}
				<div class="status-text rolling-text">
					🌟 Rolling the dice...
				</div>
			{:else if gameState === 'bouncing'}
				<div class="status-text bouncing-text">
					⚡ Almost there...
				</div>
			{:else if gameState === 'stopped' && result}
				<div class="result-container">
					<div class="dice-result">
						🎯 Rolled: <strong>{finalValue}</strong>
					</div>
					<div class="winner-announcement">
						🎉 Your choice: <strong>{result.name || result.custom}</strong>
					</div>
				</div>
			{/if}
		</div>

		<!-- Result Display (Prominent Position) -->
		{#if gameState === 'stopped' && result}
			<!-- svelte-ignore a11y-click-events-have-key-events -->
			<!-- svelte-ignore a11y-no-static-element-interactions -->
			<div class="result-overlay" on:click={resetDice}>
				<!-- svelte-ignore a11y-click-events-have-key-events -->
				<!-- svelte-ignore a11y-no-static-element-interactions -->
				<div class="result-card" on:click|stopPropagation>
					<button class="close-btn" on:click={resetDice}>×</button>
					<div class="result-header">🎯 Dice Result!</div>
					<div class="dice-result-display">
						<div class="rolled-number">Rolled: {finalValue}</div>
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
						<button class="reset-btn" on:click={resetDice}>
							🔄 Roll Again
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
					✅ Start Dice Game
				</button>
			</div>
		{:else if gameState === 'ready'}
			<div class="ready-controls">
				<button class="roll-btn" on:click={rollDice}>
					🎲 Roll the Dice!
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
						gameType="dice" 
						gameResult="🎲 Rolled: {finalValue}"
						on:close={() => showShareCard = false}
					/>
				</div>
			</div>
		{/if}
	</div>
{/if}

<style>
	.dice-game-container {
		padding: 20px;
		text-align: center;
		min-height: 400px;
	}

	.no-restaurants {
		text-align: center;
		padding: 40px 20px;
		color: #ffd93d;
	}

	.dice-container {
		position: relative;
		perspective: 1000px;
		margin: 40px auto;
		width: 150px;
		height: 150px;
	}

	.dice-shadow {
		position: absolute;
		bottom: -20px;
		left: 50%;
		transform: translateX(-50%);
		width: 100px;
		height: 20px;
		background: radial-gradient(ellipse, rgba(0, 0, 0, 0.3) 0%, transparent 70%);
		border-radius: 50%;
		transition: all 0.3s ease;
	}

	.dice-shadow.rolling-shadow {
		animation: shadow-dance 0.1s ease-in-out infinite;
	}

	.dice-shadow.bouncing-shadow {
		animation: shadow-bounce 0.5s ease-in-out 3;
	}

	.dice {
		position: relative;
		width: 120px;
		height: 120px;
		margin: 0 auto;
		transform-style: preserve-3d;
		transition: transform 0.3s ease;
	}

	.dice.rolling {
		animation: dice-roll 1.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
	}

	.dice.bouncing {
		animation: dice-bounce 0.5s ease-in-out 3;
	}

	.dice.stopped {
		animation: dice-settle 0.5s ease-out;
	}

	.dice-face {
		position: absolute;
		width: 120px;
		height: 120px;
		background: linear-gradient(135deg, #fff 0%, #f0f0f0 100%);
		border: 3px solid #ddd;
		border-radius: 15px;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 
			inset 0 0 20px rgba(0, 0, 0, 0.1),
			0 8px 25px rgba(0, 0, 0, 0.2);
	}

	.dice-face.front { transform: rotateY(0deg) translateZ(60px); }
	.dice-face.back { transform: rotateY(180deg) translateZ(60px); }
	.dice-face.right { transform: rotateY(90deg) translateZ(60px); }
	.dice-face.left { transform: rotateY(-90deg) translateZ(60px); }
	.dice-face.top { transform: rotateX(90deg) translateZ(60px); }
	.dice-face.bottom { transform: rotateX(-90deg) translateZ(60px); }

	.dot {
		position: absolute;
		width: 16px;
		height: 16px;
		background: #333;
		border-radius: 50%;
		transform: translate(-50%, -50%);
		box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.3);
	}

	.dice-glow {
		position: absolute;
		top: -10px;
		left: -10px;
		right: -10px;
		bottom: -10px;
		background: radial-gradient(circle, rgba(255, 217, 61, 0.3) 0%, transparent 70%);
		border-radius: 20px;
		opacity: 0;
		transition: opacity 0.3s ease;
	}

	.dice.rolling .dice-glow {
		opacity: 1;
		animation: glow-pulse 0.2s ease-in-out infinite alternate;
	}

	.particles {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 200px;
		height: 200px;
		pointer-events: none;
	}

	.particle {
		position: absolute;
		top: 50%;
		left: 50%;
		width: 6px;
		height: 6px;
		background: #ffd93d;
		border-radius: 50%;
		animation: particle-orbit 1s linear infinite;
		animation-delay: var(--delay);
		transform-origin: 100px 0;
	}

	.game-status {
		margin: 30px 0;
		min-height: 60px;
		display: flex;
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
	}

	.ready-text {
		color: #96ceb4;
	}

	.rolling-text {
		color: #ffd93d;
		animation: pulse-glow 0.8s ease-in-out infinite alternate;
	}

	.bouncing-text {
		color: #ff6b6b;
		animation: bounce-text 0.3s ease-in-out infinite alternate;
	}

	.result-container {
		text-align: center;
	}

	.dice-result {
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
		max-width: 800px;
		margin: 0 auto;
	}

	.setup-text {
		color: #96ceb4;
		margin-bottom: 20px;
	}

	.dice-customization {
		background: rgba(255, 255, 255, 0.05);
		border-radius: 15px;
		padding: 20px;
		border: 2px solid rgba(255, 255, 255, 0.1);
	}

	.quick-setup {
		text-align: center;
		margin-bottom: 25px;
	}

	.default-btn {
		background: linear-gradient(45deg, #4ecdc4, #96ceb4);
		border: none;
		padding: 12px 24px;
		border-radius: 20px;
		color: #1a1a2e;
		font-weight: bold;
		cursor: pointer;
		transition: all 0.3s ease;
		margin-bottom: 10px;
	}

	.default-btn:hover {
		transform: translateY(-2px);
		box-shadow: 0 6px 20px rgba(78, 205, 196, 0.4);
	}

	.help-text {
		color: #ccc;
		font-size: 0.9rem;
		margin: 10px 0 0 0;
	}

	.dice-options-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 15px;
	}

	.dice-option-setup {
		background: rgba(255, 255, 255, 0.05);
		border-radius: 12px;
		padding: 15px;
		border: 2px solid rgba(255, 255, 255, 0.1);
		text-align: center;
	}

	.dice-option-setup h4 {
		margin: 0 0 10px 0;
		color: #ffd93d;
		font-size: 1rem;
	}

	.dice-dots {
		position: relative;
		width: 40px;
		height: 40px;
		background: white;
		border-radius: 6px;
		margin: 0 auto 15px auto;
		border: 2px solid #ddd;
	}

	.mini-dot {
		position: absolute;
		width: 4px;
		height: 4px;
		background: #333;
		border-radius: 50%;
		transform: translate(-50%, -50%);
	}

	.option-controls {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.restaurant-selector select,
	.custom-input input {
		width: 100%;
		padding: 6px 10px;
		border-radius: 6px;
		border: 2px solid rgba(255, 255, 255, 0.2);
		background: rgba(26, 26, 46, 0.9);
		color: white;
		font-size: 0.8rem;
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
		padding: 6px 10px;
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
		padding: 6px 10px;
		background: rgba(255, 217, 61, 0.1);
		border-radius: 6px;
		border: 1px solid rgba(255, 217, 61, 0.3);
		font-size: 0.75rem;
		color: #ffd93d;
		font-weight: bold;
		min-height: 20px;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.dice-preview {
		margin-top: 20px;
	}

	.preview-options {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 10px;
		max-width: 600px;
		margin: 0 auto;
	}

	.preview-option {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 8px 12px;
		background: rgba(255, 255, 255, 0.1);
		border-radius: 8px;
		border: 1px solid rgba(255, 255, 255, 0.2);
	}

	.preview-number {
		width: 20px;
		height: 20px;
		background: #ffd93d;
		color: #1a1a2e;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: bold;
		font-size: 0.8rem;
		flex-shrink: 0;
	}

	.preview-text {
		font-size: 0.85rem;
		color: white;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.setup-controls,
	.ready-controls {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 15px;
		margin-top: 20px;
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

	.dice-result-display {
		margin-bottom: 20px;
	}

	.rolled-number {
		font-size: 1.5rem;
		font-weight: bold;
		color: #4ecdc4;
		background: rgba(78, 205, 196, 0.1);
		padding: 10px 20px;
		border-radius: 15px;
		border: 2px solid rgba(78, 205, 196, 0.3);
		display: inline-block;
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

	.roll-btn {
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

	.roll-btn:hover {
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
	@keyframes dice-roll {
		0% { transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg); }
		25% { transform: rotateX(180deg) rotateY(180deg) rotateZ(90deg); }
		50% { transform: rotateX(360deg) rotateY(360deg) rotateZ(180deg); }
		75% { transform: rotateX(540deg) rotateY(540deg) rotateZ(270deg); }
		100% { transform: rotateX(720deg) rotateY(720deg) rotateZ(360deg); }
	}

	@keyframes dice-bounce {
		0%, 100% { transform: translateY(0px) rotateX(0deg); }
		50% { transform: translateY(-20px) rotateX(10deg); }
	}

	@keyframes dice-settle {
		0% { transform: scale(1.1) rotateX(5deg); }
		50% { transform: scale(0.95) rotateX(-2deg); }
		100% { transform: scale(1) rotateX(0deg); }
	}

	@keyframes shadow-dance {
		0%, 100% { transform: translateX(-50%) scale(1); }
		50% { transform: translateX(-50%) scale(1.2); }
	}

	@keyframes shadow-bounce {
		0%, 100% { transform: translateX(-50%) scale(1); }
		50% { transform: translateX(-50%) scale(0.8); }
	}

	@keyframes glow-pulse {
		0% { opacity: 0.3; }
		100% { opacity: 0.7; }
	}

	@keyframes particle-orbit {
		0% { transform: rotate(var(--angle)) translateX(100px) rotate(calc(-1 * var(--angle))); }
		100% { transform: rotate(calc(var(--angle) + 360deg)) translateX(100px) rotate(calc(-1 * (var(--angle) + 360deg))); }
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
		.dice-container {
			width: 180px;
			height: 180px;
		}

		.dice {
			width: 150px;
			height: 150px;
		}

		.dice-face {
			width: 150px;
			height: 150px;
		}

		.dice-face.front { transform: rotateY(0deg) translateZ(75px); }
		.dice-face.back { transform: rotateY(180deg) translateZ(75px); }
		.dice-face.right { transform: rotateY(90deg) translateZ(75px); }
		.dice-face.left { transform: rotateY(-90deg) translateZ(75px); }
		.dice-face.top { transform: rotateX(90deg) translateZ(75px); }
		.dice-face.bottom { transform: rotateX(-90deg) translateZ(75px); }

		.dot {
			width: 20px;
			height: 20px;
		}
	}

	@media (max-width: 768px) {
		.dice-container {
			width: 120px;
			height: 120px;
		}

		.dice {
			width: 100px;
			height: 100px;
		}

		.dice-face {
			width: 100px;
			height: 100px;
		}

		.dice-face.front { transform: rotateY(0deg) translateZ(50px); }
		.dice-face.back { transform: rotateY(180deg) translateZ(50px); }
		.dice-face.right { transform: rotateY(90deg) translateZ(50px); }
		.dice-face.left { transform: rotateY(-90deg) translateZ(50px); }
		.dice-face.top { transform: rotateX(90deg) translateZ(50px); }
		.dice-face.bottom { transform: rotateX(-90deg) translateZ(50px); }

		.dot {
			width: 12px;
			height: 12px;
		}

		.dice-options-grid {
			grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
			gap: 12px;
		}

		.dice-option-setup {
			padding: 12px;
		}

		.preview-options {
			grid-template-columns: 1fr;
			gap: 8px;
		}

		.ready-controls {
			flex-direction: column;
		}
	}
</style>