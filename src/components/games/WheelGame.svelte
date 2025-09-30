<script>
	import { createEventDispatcher } from "svelte";
	import ShareableCard from "../ShareableCard.svelte";

	export let restaurants = [];
	export let isPlaying = false;
	export let result = null;

	const dispatch = createEventDispatcher();

	let gameState = 'ready'; // 'ready', 'spinning', 'slowing', 'stopped'
	let finalRotation = 0;
	let selectedSegment = null;
	let showShareCard = false;

	// Generate dynamic wheel segments based on restaurant count
	function generateWheelStyle() {
		const segmentCount = Math.min(restaurants.length, 12);
		if (segmentCount === 0) {
			return "background: conic-gradient(#ff6b6b 0deg 360deg);";
		}

		const colors = [
			"#ff6b6b", "#4ecdc4", "#45b7d1", "#96ceb4",
			"#feca57", "#ff9ff3", "#a8e6cf", "#dda0dd",
			"#98d8c8", "#f7dc6f", "#bb8fce", "#85c1e9"
		];

		let gradientStops = [];
		const degreesPerSegment = 360 / segmentCount;

		for (let i = 0; i < segmentCount; i++) {
			const startDegree = i * degreesPerSegment;
			const endDegree = (i + 1) * degreesPerSegment;
			const color = colors[i % colors.length];
			gradientStops.push(`${color} ${startDegree}deg ${endDegree}deg`);
		}

		return `background: conic-gradient(${gradientStops.join(", ")});`;
	}

	// Generate positioning for individual segment text
	function generateSegmentStyle(index, totalSegments) {
		const degreesPerSegment = 360 / totalSegments;
		const angle = index * degreesPerSegment + degreesPerSegment / 2;
		const radius = 120;

		const x = Math.cos(((angle - 90) * Math.PI) / 180) * radius;
		const y = Math.sin(((angle - 90) * Math.PI) / 180) * radius;

		return `transform: translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${angle}deg);`;
	}

	function spinWheel() {
		if (gameState !== 'ready') return;
		
		gameState = 'spinning';
		dispatch("play");

		// Calculate final rotation (multiple full spins + random position)
		const spins = 5 + Math.random() * 3; // 5-8 full rotations
		const randomAngle = Math.random() * 360;
		finalRotation = spins * 360 + randomAngle;

		// Determine which segment wins
		const segmentCount = Math.min(restaurants.length, 12);
		const degreesPerSegment = 360 / segmentCount;
		const normalizedAngle = (360 - (randomAngle % 360)) % 360;
		selectedSegment = Math.floor(normalizedAngle / degreesPerSegment);

		// Start spinning animation
		setTimeout(() => {
			gameState = 'slowing';
		}, 2000);

		// Stop and show result
		setTimeout(() => {
			gameState = 'stopped';
			result = restaurants[selectedSegment];
			dispatch("selection", { result });
		}, 4000);
	}

	function resetWheel() {
		gameState = 'ready';
		finalRotation = 0;
		selectedSegment = null;
		result = null;
	}
</script>

{#if restaurants.length === 0}
	<div class="no-restaurants">
		<p>🍽️ No restaurants to display on wheel</p>
		<p>Please adjust your filters</p>
	</div>
{:else}
	<div class="wheel-game-container">
		<!-- Wheel Container with Glow Effect -->
		<div class="wheel-container">
			<!-- Animated Pointer -->
			<div class="wheel-pointer {gameState === 'spinning' ? 'bouncing' : ''}">
				<div class="pointer-arrow">📍</div>
				<div class="pointer-glow"></div>
			</div>

			<!-- Main Wheel -->
			<div
				class="wheel {gameState === 'spinning' ? 'spinning' : ''} {gameState === 'slowing' ? 'slowing' : ''}"
				style="{generateWheelStyle()}; --final-rotation: {finalRotation}deg;"
			>
				<!-- Center Hub -->
				<div class="wheel-center">
					<div class="center-icon">🎯</div>
					<div class="center-glow"></div>
				</div>

				<!-- Restaurant Segments -->
				{#each restaurants.slice(0, Math.min(restaurants.length, 12)) as restaurant, index}
					<div
						class="wheel-segment {selectedSegment === index && gameState === 'stopped' ? 'winner' : ''}"
						style={generateSegmentStyle(index, Math.min(restaurants.length, 12))}
					>
						<span class="segment-text">
							{restaurant.name.length > 15 ? restaurant.name.substring(0, 15) + "..." : restaurant.name}
						</span>
					</div>
				{/each}

				<!-- Decorative Elements -->
				<div class="wheel-rim"></div>
			</div>

			<!-- Particle Effects -->
			{#if gameState === 'spinning'}
				<div class="particles">
					{#each Array(8) as _, i}
						<div class="particle" style="--delay: {i * 0.2}s; --angle: {i * 45}deg;"></div>
					{/each}
				</div>
			{/if}
		</div>

		<!-- Game Info -->
		<div class="wheel-info">
			<p class="restaurant-count">🍽️ {Math.min(restaurants.length, 12)} restaurants on the wheel</p>
			{#if restaurants.length > 12}
				<p class="more-info">+ {restaurants.length - 12} more in the pool</p>
			{/if}
		</div>

		<!-- Result Display (Prominent Position) -->
		{#if gameState === 'stopped' && result}
			<!-- svelte-ignore a11y-click-events-have-key-events -->
			<!-- svelte-ignore a11y-no-static-element-interactions -->
			<div class="result-overlay" on:click={resetWheel}>
				<!-- svelte-ignore a11y-click-events-have-key-events -->
				<!-- svelte-ignore a11y-no-static-element-interactions -->
				<div class="result-card" on:click|stopPropagation>
					<button class="close-btn" on:click={resetWheel}>×</button>
					<div class="result-header">🎉 Winner!</div>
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
						<button class="reset-btn" on:click={resetWheel}>
							🔄 Spin Again
						</button>
						<button class="share-btn" on:click={() => showShareCard = true}>
							📤 Share Result
						</button>
					</div>
				</div>
			</div>
		{/if}

		<!-- Game Controls -->
		{#if gameState === 'ready'}
			<button class="spin-btn" on:click={spinWheel}>
				🎡 Spin the Wheel!
			</button>
		{:else if gameState === 'spinning'}
			<div class="status-text spinning-text">
				🌟 Spinning... Let fate decide!
			</div>
		{:else if gameState === 'slowing'}
			<div class="status-text slowing-text">
				⏳ Slowing down...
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
						gameType="wheel" 
						gameResult="🎡 Wheel Winner!"
						on:close={() => showShareCard = false}
					/>
				</div>
			</div>
		{/if}
	</div>
{/if}

<style>
	.wheel-game-container {
		padding: 20px;
		text-align: center;
	}

	.no-restaurants {
		text-align: center;
		padding: 40px 20px;
		color: #ffd93d;
	}

	.wheel-container {
		position: relative;
		display: inline-block;
		margin: 30px auto;
	}

	.wheel {
		width: 320px;
		height: 320px;
		border-radius: 50%;
		position: relative;
		box-shadow: 
			0 0 30px rgba(255, 217, 61, 0.3),
			0 10px 40px rgba(0, 0, 0, 0.3),
			inset 0 0 20px rgba(255, 255, 255, 0.1);
		transition: transform 0.1s ease-out;
	}

	.wheel-rim {
		position: absolute;
		top: -8px;
		left: -8px;
		right: -8px;
		bottom: -8px;
		border: 8px solid #ffd93d;
		border-radius: 50%;
		box-shadow: 
			0 0 20px rgba(255, 217, 61, 0.5),
			inset 0 0 20px rgba(255, 217, 61, 0.2);
	}

	.wheel.spinning {
		animation: spin-fast 2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
	}

	.wheel.slowing {
		animation: spin-slow 2s cubic-bezier(0.23, 1, 0.32, 1) forwards;
	}

	.wheel-pointer {
		position: absolute;
		top: -25px;
		left: 50%;
		transform: translateX(-50%);
		z-index: 20;
	}

	.pointer-arrow {
		font-size: 2.5rem;
		filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3));
		position: relative;
		z-index: 2;
	}

	.pointer-glow {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 40px;
		height: 40px;
		background: radial-gradient(circle, rgba(255, 217, 61, 0.6) 0%, transparent 70%);
		border-radius: 50%;
		z-index: 1;
	}

	.wheel-pointer.bouncing .pointer-arrow {
		animation: bounce-pointer 0.5s ease-in-out infinite alternate;
	}

	.wheel-center {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 80px;
		height: 80px;
		background: linear-gradient(135deg, #fff, #f0f0f0);
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 15;
		box-shadow: 
			0 8px 25px rgba(0, 0, 0, 0.3),
			inset 0 2px 10px rgba(255, 255, 255, 0.8);
	}

	.center-icon {
		font-size: 2.5rem;
		z-index: 2;
		position: relative;
	}

	.center-glow {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 100px;
		height: 100px;
		background: radial-gradient(circle, rgba(255, 107, 107, 0.3) 0%, transparent 70%);
		border-radius: 50%;
		z-index: 1;
	}

	.wheel-segment {
		position: absolute;
		top: 50%;
		left: 50%;
		transform-origin: center;
		pointer-events: none;
		z-index: 10;
		transition: all 0.3s ease;
	}

	.segment-text {
		font-size: 0.75rem;
		font-weight: bold;
		color: white;
		text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
		white-space: nowrap;
		display: block;
		text-align: center;
		padding: 4px 8px;
		background: rgba(0, 0, 0, 0.2);
		border-radius: 12px;
		backdrop-filter: blur(2px);
	}

	.wheel-segment.winner .segment-text {
		background: rgba(255, 217, 61, 0.9);
		color: #1a1a2e;
		font-weight: 900;
		animation: winner-pulse 1s ease-in-out infinite alternate;
	}

	.particles {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 400px;
		height: 400px;
		pointer-events: none;
		z-index: 5;
	}

	.particle {
		position: absolute;
		top: 50%;
		left: 50%;
		width: 8px;
		height: 8px;
		background: #ffd93d;
		border-radius: 50%;
		animation: particle-spin 2s linear infinite;
		animation-delay: var(--delay);
		transform-origin: 200px 0;
		opacity: 0.8;
	}

	.wheel-info {
		margin: 20px 0;
		color: #ffd93d;
	}

	.restaurant-count {
		font-size: 1rem;
		margin: 0;
	}

	.more-info {
		font-size: 0.9rem;
		color: #96ceb4;
		margin: 5px 0 0 0;
	}

	.spin-btn {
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

	.spin-btn:hover {
		transform: translateY(-3px);
		box-shadow: 0 8px 25px rgba(255, 107, 107, 0.5);
	}

	.status-text {
		font-size: 1.2rem;
		font-weight: bold;
		margin-top: 20px;
		padding: 15px 25px;
		border-radius: 20px;
		background: rgba(255, 255, 255, 0.1);
		backdrop-filter: blur(10px);
	}

	.spinning-text {
		color: #ffd93d;
		animation: pulse-glow 1s ease-in-out infinite alternate;
	}

	.slowing-text {
		color: #ff6b6b;
		animation: fade-pulse 0.8s ease-in-out infinite alternate;
	}

	.result-container {
		margin-top: 20px;
	}

	.winner-announcement {
		font-size: 1.3rem;
		font-weight: bold;
		color: #ffd93d;
		margin-bottom: 15px;
		padding: 20px;
		background: rgba(255, 217, 61, 0.1);
		border-radius: 15px;
		border: 2px solid rgba(255, 217, 61, 0.3);
		animation: winner-glow 2s ease-in-out infinite alternate;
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
	}

	.reset-btn:hover {
		background: rgba(255, 255, 255, 0.2);
		border-color: rgba(255, 255, 255, 0.5);
		transform: translateY(-2px);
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

	/* Animations */
	@keyframes spin-fast {
		0% { transform: rotate(0deg); }
		100% { transform: rotate(1440deg); }
	}

	@keyframes spin-slow {
		0% { transform: rotate(1440deg); }
		100% { transform: rotate(var(--final-rotation)); }
	}

	@keyframes bounce-pointer {
		0% { transform: translateY(0px); }
		100% { transform: translateY(-8px); }
	}

	@keyframes particle-spin {
		0% { transform: rotate(var(--angle)) translateX(200px) rotate(calc(-1 * var(--angle))); }
		100% { transform: rotate(calc(var(--angle) + 360deg)) translateX(200px) rotate(calc(-1 * (var(--angle) + 360deg))); }
	}

	@keyframes winner-pulse {
		0% { transform: scale(1); }
		100% { transform: scale(1.05); }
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

	@keyframes fade-pulse {
		0% { opacity: 0.7; }
		100% { opacity: 1; }
	}

	@keyframes winner-glow {
		0% { 
			box-shadow: 0 0 20px rgba(255, 217, 61, 0.3);
		}
		100% { 
			box-shadow: 0 0 30px rgba(255, 217, 61, 0.6);
		}
	}

	/* Responsive Design */
	@media (min-width: 1024px) {
		.wheel {
			width: 400px;
			height: 400px;
		}

		.wheel-center {
			width: 100px;
			height: 100px;
		}

		.center-icon {
			font-size: 3rem;
		}

		.segment-text {
			font-size: 0.85rem;
		}
	}

	@media (max-width: 768px) {
		.wheel {
			width: 280px;
			height: 280px;
		}

		.wheel-center {
			width: 60px;
			height: 60px;
		}

		.center-icon {
			font-size: 2rem;
		}

		.segment-text {
			font-size: 0.65rem;
		}
	}

	@media (max-width: 480px) {
		.wheel {
			width: 240px;
			height: 240px;
		}

		.wheel-center {
			width: 50px;
			height: 50px;
		}

		.center-icon {
			font-size: 1.8rem;
		}

		.segment-text {
			font-size: 0.6rem;
		}
	}
</style>