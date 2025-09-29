<script>
	import { createEventDispatcher } from "svelte";

	export let restaurants = [];
	export let isPlaying = false;
	export let result = null;

	const dispatch = createEventDispatcher();

	let animationKey = 0;
	let finalSide = "heads"; // Default side
	let animationFlips = 0; // Control number of flips

	$: if (isPlaying) {
		// Increment key to force animation restart
		animationKey++;
		// Random number of flips (10-15) + final position
		animationFlips = Math.floor(Math.random() * 6) + 10;
	}

	function flipCoin() {
		dispatch("play");
		isPlaying = true;

		setTimeout(() => {
			// Randomly determine the result
			finalSide = Math.random() < 0.5 ? "heads" : "tails";
			result = finalSide === "heads" ? restaurants[0] : restaurants[1];
			isPlaying = false;
			dispatch("selection", { result });
		}, 2000);
	}
</script>

{#if restaurants.length === 0}
	<div class="text-center py-8 px-4 text-[#ffd93d]">
		<p>🍽️ No restaurants available</p>
		<p>Please adjust your filters</p>
	</div>
{:else}
	<div key={animationKey} class="coin-container">
		<div
			class="coin {isPlaying ? 'flipping' : ''}"
			style={!isPlaying && finalSide === "tails"
				? "transform: rotateY(180deg);"
				: "transform: rotateY(0deg);"}
		>
			<div class="coin-side heads">👑</div>
			<div class="coin-side tails">1</div>
		</div>
	</div>

	{#if !isPlaying && !result}
		<button
			class="mt-6 py-3 px-6 bg-gradient-to-r from-[#ff6b6b] to-[#ffd93d] text-[#1a1a2e] font-bold rounded-full shadow-md transition-all hover:-translate-y-1 hover:shadow-lg"
			on:click={flipCoin}
		>
			🎮 開始遊戲
		</button>
	{/if}
{/if}

<style>
	.coin-container {
		perspective: 1000px;
		width: 100px;
		height: 100px;
		margin: 0 auto;
	}

	.coin {
		position: relative;
		width: 100%;
		height: 100%;
		transform-style: preserve-3d;
		transition: transform 0.1s ease-out;
	}

	.coin.flipping {
		animation: flip 2s ease-in-out forwards;
	}

	.coin-side {
		position: absolute;
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 3rem;
		border-radius: 50%;
		background: linear-gradient(45deg, #ffd93d, #ff6b6b);
		backface-visibility: hidden;
	}

	.coin-side.tails {
		transform: rotateY(180deg);
	}

	@keyframes flip {
		0% {
			transform: rotateY(0);
		}
		100% {
			transform: rotateY(1080deg);
		}
	}
</style>
