<script>
	import { createEventDispatcher } from "svelte";

	export let restaurants = [];
	export let isPlaying = false;
	export let result = null;

	const dispatch = createEventDispatcher();

	// Generate dynamic wheel segments based on restaurant count
	function generateWheelStyle() {
		console.log(
			"WheelGame: Generating wheel style, restaurant count:",
			restaurants.length
		);
		const segmentCount = Math.min(restaurants.length, 12);
		if (segmentCount === 0) {
			console.log("No restaurants, using default style");
			return "background: conic-gradient(#ff6b6b 0deg 360deg);";
		}

		const colors = [
			"#ff6b6b",
			"#4ecdc4",
			"#45b7d1",
			"#96ceb4",
			"#feca57",
			"#ff9ff3",
			"#a8e6cf",
			"#dda0dd",
			"#98d8c8",
			"#f7dc6f",
			"#bb8fce",
			"#85c1e9",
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
		const radius = 120; // Distance from center

		const x = Math.cos(((angle - 90) * Math.PI) / 180) * radius;
		const y = Math.sin(((angle - 90) * Math.PI) / 180) * radius;

		return `transform: translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${angle}deg);`;
	}
</script>

{#if restaurants.length === 0}
	<div class="text-center py-8 px-4 text-[#ffd93d]">
		<p>🍽️ No restaurants to display on wheel</p>
		<p>Please adjust your filters</p>
	</div>
{:else}
	<div class="relative my-8 flex justify-center">
		<!-- Pointer positioned absolutely relative to the container -->
		<div
			class="absolute -top-5 left-1/2 transform -translate-x-1/2 text-4xl z-10"
		>
			📍
		</div>

		<!-- Spinning wheel -->
		<div
			class="wheel {isPlaying ? 'spinning' : ''}"
			style={generateWheelStyle()}
		>
			<div
				class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-5xl z-10 bg-white rounded-full w-[60px] h-[60px] flex items-center justify-center shadow-lg"
			>
				🎯
			</div>

			{#each restaurants.slice(0, Math.min(restaurants.length, 12)) as restaurant, index}
				<div
					class="wheel-segment absolute top-1/2 left-1/2 pointer-events-none"
					style={generateSegmentStyle(index, Math.min(restaurants.length, 12))}
				>
					<span
						class="text-xs font-bold text-white text-shadow text-center whitespace-nowrap block"
					>
						{restaurant.name.length > 15
							? restaurant.name.substring(0, 15) + "..."
							: restaurant.name}
					</span>
				</div>
			{/each}
		</div>
	</div>

	<div class="text-center mt-4 text-[#ffd93d]">
		<p>🍽️ {Math.min(restaurants.length, 12)} restaurants on the wheel</p>
		{#if restaurants.length > 12}
			<p class="text-sm text-[#96ceb4] mt-1">
				+ {restaurants.length - 12} more in the pool
			</p>
		{/if}
	</div>

	{#if !isPlaying && !result}
		<button
			class="mt-6 py-3 px-6 bg-gradient-to-r from-[#ff6b6b] to-[#ffd93d] text-[#1a1a2e] font-bold rounded-full shadow-md transition-all hover:-translate-y-1 hover:shadow-lg"
			on:click={() => dispatch("play")}
		>
			🎮 開始遊戲
		</button>
	{/if}
{/if}

<style>
	.wheel {
		width: 320px;
		height: 320px;
		border: 12px solid #ffd93d;
		border-radius: 50%;
		position: relative;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
	}

	.spinning {
		animation: spin 3s ease-out;
	}

	.text-shadow {
		text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.7);
	}

	@keyframes spin {
		0% {
			transform: rotate(0deg);
		}
		100% {
			transform: rotate(1800deg);
		}
	}

	@media (max-width: 768px) {
		.wheel {
			width: 280px;
			height: 280px;
			border-width: 10px;
		}
	}

	@media (max-width: 480px) {
		.wheel {
			width: 240px;
			height: 240px;
			border-width: 8px;
		}
	}
</style>
