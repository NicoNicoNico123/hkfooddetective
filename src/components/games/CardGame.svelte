<script>
	import { createEventDispatcher } from "svelte";

	export let restaurants = [];
	export let isPlaying = false;
	export let result = null;

	const dispatch = createEventDispatcher();

	let cardsSelectable = false;
	let cardCount = Math.min(restaurants.length, 12); // Limit to reasonable number
	let shuffledRestaurants = [];
	let selectedIndex = null;

	function startGame() {
		// Start shuffling animation
		isPlaying = true;
		cardsSelectable = false;
		selectedIndex = null;

		// Shuffle restaurants and slice to get the right number
		shuffledRestaurants = [...restaurants]
			.sort(() => Math.random() - 0.5)
			.slice(0, cardCount);

		// After animation completes, make cards selectable
		setTimeout(() => {
			isPlaying = false;
			cardsSelectable = true;
		}, 2000);
	}

	function selectCard(restaurant, index) {
		if (!cardsSelectable) return;

		result = restaurant;
		cardsSelectable = false;
		selectedIndex = index;

		// Notify parent component
		dispatch("selection", { result });
	}
</script>

{#if restaurants.length === 0}
	<div class="text-center py-8 px-4 text-[#ffd93d]">
		<p>🍽️ No restaurants available</p>
		<p>Please adjust your filters</p>
	</div>
{:else}
	<!-- Cards grid -->
	<div class="my-8 grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4 px-2">
		{#each shuffledRestaurants.length ? shuffledRestaurants : Array(Math.min(9, restaurants.length)).fill(null) as restaurant, index}
			<button
				class="card-container relative {isPlaying
					? 'shuffling'
					: ''} {cardsSelectable ? 'selectable' : ''} {selectedIndex === index
					? 'selected'
					: ''}"
				on:click={() =>
					restaurant && cardsSelectable && selectCard(restaurant, index)}
				style="--initial-delay: {index * 50}ms;"
			>
				<div
					class="card bg-white rounded-lg flex flex-col items-center justify-center p-3 shadow-lg transform transition-transform hover:scale-105 h-32 w-full"
				>
					{#if selectedIndex === index}
						<div class="text-3xl mb-2">�️</div>
						<div
							class="text-xs text-center font-medium text-gray-700 overflow-hidden"
						>
							{restaurant.name}
						</div>
					{:else}
						<div class="text-3xl mb-2">🃏</div>
					{/if}
				</div>
				{#if cardsSelectable && selectedIndex === null}
					<div
						class="absolute bottom-2 left-0 right-0 text-center text-xs text-[#ff6b6b] font-semibold"
					>
						Click to select
					</div>
				{/if}
			</button>
		{/each}
	</div>

	{#if !isPlaying && !result && !cardsSelectable}
		<button
			class="mt-6 py-3 px-6 bg-gradient-to-r from-[#ff6b6b] to-[#ffd93d] text-[#1a1a2e] font-bold rounded-full shadow-md transition-all hover:-translate-y-1 hover:shadow-lg"
			on:click={startGame}
		>
			🎮 開始遊戲
		</button>
	{/if}

	{#if cardsSelectable}
		<p class="text-center text-[#ffd93d] mt-4">
			Pick a card to reveal your restaurant!
		</p>
	{/if}
{/if}

<style>
	.card-container {
		perspective: 1000px;
	}

	.selectable {
		cursor: pointer;
	}

	.selectable .card {
		box-shadow: 0 4px 15px rgba(255, 217, 61, 0.2);
		border: 2px solid transparent;
	}

	.selectable:hover .card {
		border-color: #ffd93d;
		box-shadow: 0 8px 20px rgba(255, 217, 61, 0.4);
	}

	.selected .card {
		border-color: #ff6b6b;
		box-shadow: 0 8px 20px rgba(255, 107, 107, 0.5);
	}

	.shuffling {
		animation: shuffle-card 2s ease-out;
		animation-delay: var(--initial-delay, 0ms);
	}

	@keyframes shuffle-card {
		0%,
		100% {
			transform: translateY(0px) rotate(0deg);
		}
		25% {
			transform: translateY(-15px) rotate(10deg);
		}
		50% {
			transform: translateY(-5px) rotate(-5deg);
		}
		75% {
			transform: translateY(-20px) rotate(15deg);
		}
	}
</style>
