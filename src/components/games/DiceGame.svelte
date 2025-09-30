<script>
	import { createEventDispatcher } from "svelte";
	import { onMount } from "svelte";

	export let restaurants = [];
	export let isPlaying = false;
	export let result = null;

	const dispatch = createEventDispatcher();

	let diceValue = 1;
	let rollInterval;
	let animationKey = 0; // Add a key to force re-render

	function rollDice() {
		dispatch("play");
		animationKey++; // Increment key to force re-render

		// Start rolling animation - change dice value rapidly
		rollInterval = setInterval(() => {
			diceValue = Math.floor(Math.random() * 6) + 1;
		}, 100);

		// Clear interval after animation ends
		setTimeout(() => {
			clearInterval(rollInterval);
			// Set final value
			diceValue = Math.floor(Math.random() * 6) + 1;
		}, 2000);
	}

	// Watch for isPlaying changes from parent
	$: if (isPlaying) {
		animationKey++; // Force re-render when isPlaying becomes true

		if (!rollInterval) {
			// Only start if not already rolling
			rollInterval = setInterval(() => {
				diceValue = Math.floor(Math.random() * 6) + 1;
			}, 100);

			setTimeout(() => {
				if (rollInterval) clearInterval(rollInterval);
				rollInterval = null;
			}, 2000);
		}
	}

	onMount(() => {
		return () => {
			if (rollInterval) clearInterval(rollInterval);
		};
	});
</script>

{#if restaurants.length === 0}
	<div class="text-center py-8 px-4 text-[#ffd93d]">
		<p>🍽️ No restaurants available</p>
		<p>Please adjust your filters</p>
	</div>
{:else}
	<!-- Use key to force re-render of the element when animation should restart -->
	<div
		key={animationKey}
		class="w-32 h-32 bg-white rounded-xl my-8 mx-auto shadow-lg {isPlaying
			? 'rolling'
			: ''} flex items-center justify-center"
	>
		<div class="dice-face w-24 h-24 relative">
			{#if diceValue === 1}
				<div
					class="dot absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
				></div>
			{:else if diceValue === 2}
				<div
					class="dot absolute top-1/4 left-1/4 transform -translate-x-1/2 -translate-y-1/2"
				></div>
				<div
					class="dot absolute bottom-1/4 right-1/4 transform translate-x-1/2 translate-y-1/2"
				></div>
			{:else if diceValue === 3}
				<div
					class="dot absolute top-1/4 left-1/4 transform -translate-x-1/2 -translate-y-1/2"
				></div>
				<div
					class="dot absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
				></div>
				<div
					class="dot absolute bottom-1/4 right-1/4 transform translate-x-1/2 translate-y-1/2"
				></div>
			{:else if diceValue === 4}
				<div
					class="dot absolute top-1/4 left-1/4 transform -translate-x-1/2 -translate-y-1/2"
				></div>
				<div
					class="dot absolute top-1/4 right-1/4 transform translate-x-1/2 -translate-y-1/2"
				></div>
				<div
					class="dot absolute bottom-1/4 left-1/4 transform -translate-x-1/2 translate-y-1/2"
				></div>
				<div
					class="dot absolute bottom-1/4 right-1/4 transform translate-x-1/2 translate-y-1/2"
				></div>
			{:else if diceValue === 5}
				<div
					class="dot absolute top-1/4 left-1/4 transform -translate-x-1/2 -translate-y-1/2"
				></div>
				<div
					class="dot absolute top-1/4 right-1/4 transform translate-x-1/2 -translate-y-1/2"
				></div>
				<div
					class="dot absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
				></div>
				<div
					class="dot absolute bottom-1/4 left-1/4 transform -translate-x-1/2 translate-y-1/2"
				></div>
				<div
					class="dot absolute bottom-1/4 right-1/4 transform translate-x-1/2 translate-y-1/2"
				></div>
			{:else if diceValue === 6}
				<div
					class="dot absolute top-1/4 left-1/4 transform -translate-x-1/2 -translate-y-1/2"
				></div>
				<div
					class="dot absolute top-1/4 right-1/4 transform translate-x-1/2 -translate-y-1/2"
				></div>
				<div
					class="dot absolute top-1/2 left-1/4 transform -translate-x-1/2 -translate-y-1/2"
				></div>
				<div
					class="dot absolute top-1/2 right-1/4 transform translate-x-1/2 -translate-y-1/2"
				></div>
				<div
					class="dot absolute bottom-1/4 left-1/4 transform -translate-x-1/2 translate-y-1/2"
				></div>
				<div
					class="dot absolute bottom-1/4 right-1/4 transform translate-x-1/2 translate-y-1/2"
				></div>
			{/if}
		</div>
	</div>

	{#if !isPlaying && !result}
		<button
			class="mt-6 py-3 px-6 bg-gradient-to-r from-[#ff6b6b] to-[#ffd93d] text-[#1a1a2e] font-bold rounded-full shadow-md transition-all hover:-translate-y-1 hover:shadow-lg"
			on:click={rollDice}
		>
			🎲 擲骰子
		</button>
	{/if}
{/if}

<style>
	.rolling {
		animation: roll 2s ease-out;
	}

	.dot {
		width: 8px;
		height: 8px;
		background-color: #333;
		border-radius: 50%;
	}

	@keyframes roll {
		0% {
			transform: rotate(0deg) translateY(0);
		}
		25% {
			transform: rotate(90deg) translateY(-20px);
		}
		50% {
			transform: rotate(180deg) translateY(0);
		}
		75% {
			transform: rotate(270deg) translateY(-20px);
		}
		100% {
			transform: rotate(360deg) translateY(0);
		}
	}
</style>
