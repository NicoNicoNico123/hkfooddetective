<script>
  import {
    currentStep,
    filteredRestaurants,
    selectedRestaurant,
  } from "../stores/app.js";
  import { currentLanguage, translations } from "../stores/language.js";

  let lang;
  let restaurantList = [];
  let gameType = "";
  let isPlaying = false;
  let result = null;

  currentLanguage.subscribe((value) => (lang = value));
  filteredRestaurants.subscribe((value) => {
    console.log("GamePicker received restaurants:", value.length);
    restaurantList = value;
  });

  $: t = translations[lang];

  function goBack() {
    currentStep.set("results");
  }

  function selectGame(type) {
    gameType = type;
    result = null;
  }

  function playGame() {
    if (restaurantList.length === 0) return;

    isPlaying = true;
    result = null;

    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * restaurantList.length);
      result = restaurantList[randomIndex];
      selectedRestaurant.set(result);
      isPlaying = false;
    }, 2000);
  }

  function resetGame() {
    gameType = "";
    result = null;
    isPlaying = false;
  }

  // Generate dynamic wheel segments based on restaurant count
  function generateWheelStyle() {
    console.log(
      "Generating wheel style, restaurant count:",
      restaurantList.length,
    );
    const segmentCount = Math.min(restaurantList.length, 12);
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

    console.log("Generated gradient:", gradientStops.join(", "));
    return `background: conic-gradient(${gradientStops.join(", ")});`;
  }

  // Generate positioning for individual segment text
  function generateSegmentStyle(index, totalSegments) {
    const degreesPerSegment = 360 / totalSegments;
    const angle = index * degreesPerSegment + degreesPerSegment / 2;
    const radius = 120; // Distance from center

    const x = Math.cos(((angle - 90) * Math.PI) / 180) * radius;
    const y = Math.sin(((angle - 90) * Math.PI) / 180) * radius;

    return `
      transform: translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${angle}deg);
    `;
  }
</script>

<div class="game-picker detective-bg fade-in">
  <div class="container">
    <button class="back-btn btn-secondary" on:click={goBack}>← 返回</button>

    <h2 class="title slide-up">🎲 命運決定器</h2>

    {#if !gameType}
      <div class="game-selection slide-up">
        <h3>選擇你的命運遊戲：</h3>
        <div class="games-grid">
          <button class="game-btn" on:click={() => selectGame("wheel")}>
            <div class="game-icon">🎡</div>
            <span>轉盤決定</span>
          </button>

          <button class="game-btn" on:click={() => selectGame("dice")}>
            <div class="game-icon">🎲</div>
            <span>擲骰子</span>
          </button>

          <button class="game-btn" on:click={() => selectGame("coin")}>
            <div class="game-icon">🪙</div>
            <span>拋硬幣</span>
          </button>

          <button class="game-btn" on:click={() => selectGame("cards")}>
            <div class="game-icon">🃏</div>
            <span>抽卡片</span>
          </button>
        </div>
      </div>
    {:else}
      <div class="game-area slide-up">
        <button class="reset-btn btn-secondary" on:click={resetGame}
          >← 重新選擇</button
        >

        {#if gameType === "wheel"}
          <div class="wheel-game">
            {#if restaurantList.length === 0}
              <div class="no-restaurants">
                <p>🍽️ No restaurants to display on wheel</p>
                <p>Please go back and adjust your filters</p>
              </div>
            {:else}
              <div class="wheel-container">
                <div
                  class="wheel {isPlaying ? 'spinning' : ''}"
                  style={generateWheelStyle()}
                >
                  <div class="wheel-center">🎯</div>
                  <div class="wheel-pointer">📍</div>
                  {#each restaurantList.slice(0, Math.min(restaurantList.length, 12)) as restaurant, index}
                    <div
                      class="wheel-segment"
                      style={generateSegmentStyle(
                        index,
                        Math.min(restaurantList.length, 12),
                      )}
                    >
                      <span class="segment-text"
                        >{restaurant.name.length > 15
                          ? restaurant.name.substring(0, 15) + "..."
                          : restaurant.name}</span
                      >
                    </div>
                  {/each}
                </div>
              </div>
              <div class="wheel-info">
                <p>
                  🍽️ {Math.min(restaurantList.length, 12)} restaurants on the wheel
                </p>
                {#if restaurantList.length > 12}
                  <p class="more-info">
                    + {restaurantList.length - 12} more in the pool
                  </p>
                {/if}
              </div>
            {/if}
          </div>
        {:else if gameType === "dice"}
          <div class="dice-game">
            <div class="dice {isPlaying ? 'rolling' : ''}">
              <div class="dice-face">🎲</div>
            </div>
          </div>
        {:else if gameType === "coin"}
          <div class="coin-game">
            <div class="coin {isPlaying ? 'flipping' : ''}">
              <div class="coin-side heads">👑</div>
              <div class="coin-side tails">🪙</div>
            </div>
          </div>
        {:else if gameType === "cards"}
          <div class="cards-game">
            <div class="card-deck {isPlaying ? 'shuffling' : ''}">
              <div class="card">🃏</div>
              <div class="card">🂠</div>
              <div class="card">🃁</div>
            </div>
          </div>
        {/if}

        {#if !isPlaying && !result}
          <button class="btn-primary play-btn" on:click={playGame}>
            🎮 開始遊戲
          </button>
        {/if}

        {#if isPlaying}
          <p class="playing-text">命運決定中...</p>
        {/if}

        {#if result}
          <div class="result-card glass-effect fade-in">
            <h3>🎉 命運選擇了：</h3>
            <div class="selected-restaurant">
              <h2>{result.name}</h2>
              <p>{result.address}</p>
              <div class="restaurant-details">
                <span>⭐ {result.rating}</span>
                <span>💰 {"$".repeat(result.price)}</span>
              </div>
            </div>
            <button class="btn-primary" on:click={playGame}>
              🔄 再試一次
            </button>
          </div>
        {/if}
      </div>
    {/if}
  </div>
</div>

<style>
  .game-picker {
    min-height: 100vh;
    padding: 20px;
  }

  .container {
    max-width: 600px;
    margin: 0 auto;
    text-align: center;
  }

  .back-btn {
    margin-bottom: 20px;
    float: left;
  }

  .title {
    font-size: 2rem;
    margin-bottom: 30px;
    background: linear-gradient(45deg, #ffd93d, #ff6b6b);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    clear: both;
  }

  .game-selection h3 {
    margin-bottom: 30px;
    color: #ffd93d;
  }

  .games-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
    margin-bottom: 30px;
  }

  .game-btn {
    background: rgba(255, 255, 255, 0.1);
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 20px;
    padding: 30px 20px;
    color: white;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }

  .game-btn:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: translateY(-5px);
    box-shadow: 0 10px 25px rgba(255, 107, 107, 0.3);
  }

  .game-icon {
    font-size: 3rem;
  }

  .reset-btn {
    margin-bottom: 30px;
    float: left;
  }

  .game-area {
    clear: both;
  }

  /* Wheel Game */
  .wheel-container {
    position: relative;
    margin: 30px auto;
    display: flex;
    justify-content: center;
  }

  .wheel {
    width: 320px;
    height: 320px;
    border: 12px solid #ffd93d;
    border-radius: 50%;
    position: relative;
    background: conic-gradient(
      #ff6b6b 0deg 60deg,
      #4ecdc4 60deg 120deg,
      #45b7d1 120deg 180deg,
      #96ceb4 180deg 240deg,
      #feca57 240deg 300deg,
      #ff9ff3 300deg 360deg
    );
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  }

  .wheel.spinning {
    animation: spin 3s ease-out;
  }

  .wheel-center {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-size: 3rem;
    z-index: 10;
    background: white;
    border-radius: 50%;
    width: 60px;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  }

  .wheel-pointer {
    position: absolute;
    top: -20px;
    left: 50%;
    transform: translateX(-50%);
    font-size: 2rem;
    z-index: 10;
  }

  .wheel-segment {
    position: absolute;
    top: 50%;
    left: 50%;
    transform-origin: center;
    pointer-events: none;
  }

  .segment-text {
    font-size: 0.75rem;
    font-weight: bold;
    color: white;
    text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.7);
    white-space: nowrap;
    display: block;
    text-align: center;
  }

  .wheel-info {
    text-align: center;
    margin-top: 20px;
    color: #ffd93d;
  }

  .more-info {
    font-size: 0.9rem;
    color: #96ceb4;
    margin-top: 5px;
  }

  .no-restaurants {
    text-align: center;
    padding: 40px 20px;
    color: #ffd93d;
  }

  .no-restaurants p {
    margin: 10px 0;
  }

  /* Dice Game */
  .dice {
    width: 100px;
    height: 100px;
    background: #fff;
    border-radius: 15px;
    margin: 30px auto;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  }

  .dice.rolling {
    animation: roll 2s ease-out;
  }

  .dice-face {
    font-size: 3rem;
  }

  /* Coin Game */
  .coin {
    width: 100px;
    height: 100px;
    margin: 30px auto;
    position: relative;
    transform-style: preserve-3d;
  }

  .coin.flipping {
    animation: flip 2s ease-out;
  }

  .coin-side {
    position: absolute;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: #ffd93d;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2.5rem;
    backface-visibility: hidden;
  }

  .coin-side.tails {
    transform: rotateY(180deg);
  }

  /* Cards Game */
  .card-deck {
    display: flex;
    justify-content: center;
    gap: -20px;
    margin: 30px auto;
  }

  .card-deck.shuffling .card {
    animation: shuffle 2s ease-out;
  }

  .card {
    width: 80px;
    height: 120px;
    background: #fff;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
    margin: 0 -10px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  }

  .card:nth-child(2) {
    transform: rotate(5deg);
    z-index: 2;
  }

  .card:nth-child(3) {
    transform: rotate(-5deg);
    z-index: 1;
  }

  .play-btn {
    margin-top: 30px;
    font-size: 1.2rem;
    padding: 15px 30px;
  }

  .playing-text {
    font-size: 1.2rem;
    color: #ffd93d;
    margin-top: 30px;
    animation: pulse 1s ease-in-out infinite;
  }

  .result-card {
    margin-top: 30px;
    padding: 30px;
    text-align: center;
  }

  .result-card h3 {
    color: #ffd93d;
    margin-bottom: 20px;
  }

  .selected-restaurant h2 {
    color: #ff6b6b;
    margin-bottom: 10px;
  }

  .restaurant-details {
    display: flex;
    justify-content: center;
    gap: 20px;
    margin: 15px 0 25px;
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(1800deg);
    }
  }

  @keyframes roll {
    0% {
      transform: rotate(0deg);
    }
    25% {
      transform: rotate(90deg);
    }
    50% {
      transform: rotate(180deg);
    }
    75% {
      transform: rotate(270deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  @keyframes flip {
    0% {
      transform: rotateY(0deg);
    }
    100% {
      transform: rotateY(1800deg);
    }
  }

  @keyframes shuffle {
    0%,
    100% {
      transform: translateY(0px) rotate(0deg);
    }
    25% {
      transform: translateY(-20px) rotate(10deg);
    }
    50% {
      transform: translateY(-10px) rotate(-5deg);
    }
    75% {
      transform: translateY(-30px) rotate(15deg);
    }
  }

  @media (max-width: 768px) {
    .games-grid {
      grid-template-columns: 1fr;
    }

    .wheel {
      width: 280px;
      height: 280px;
      border-width: 10px;
    }

    .wheel-center {
      width: 50px;
      height: 50px;
      font-size: 2.5rem;
    }

    .segment-text {
      font-size: 0.65rem;
    }
  }

  @media (max-width: 480px) {
    .wheel {
      width: 240px;
      height: 240px;
      border-width: 8px;
    }

    .wheel-center {
      width: 45px;
      height: 45px;
      font-size: 2rem;
    }

    .segment-text {
      font-size: 0.6rem;
    }
  }
</style>
