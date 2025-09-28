<script>
  import { showPicker, userPreferences, allRestaurants, filteredRestaurants, selectedRestaurant, userLocation } from '../stores/app.js';
  import { currentLanguage, translations } from '../stores/language.js';
  import { filterRestaurants } from '../utils/restaurants.js';
  
  let lang;
  let prefs = {};
  let restaurants = [];
  let filtered = [];
  let location = null;
  let currentView = 'preferences'; // 'preferences', 'results', 'game'
  let gameType = '';
  let isPlaying = false;
  let result = null;
  
  currentLanguage.subscribe(value => lang = value);
  userPreferences.subscribe(value => prefs = value);
  allRestaurants.subscribe(value => restaurants = value);
  filteredRestaurants.subscribe(value => filtered = value);
  userLocation.subscribe(value => location = value);
  
  $: t = translations[lang];
  
  const foodTypes = ['any', 'cantonese', 'western', 'japanese', 'korean', 'thai', 'italian', 'fastfood', 'cafe'];
  
  let maxBudget = 500;
  let maxDistance = 2000; // in meters
  
  function closePicker() {
    showPicker.set(false);
    currentView = 'preferences';
    gameType = '';
    result = null;
  }
  
  function selectOption(category, value) {
    prefs[category] = value;
    userPreferences.set(prefs);
  }
  
  async function applyFilters() {
    // Update preferences with slider values
    prefs.budget = maxBudget;
    prefs.distance = maxDistance;
    userPreferences.set(prefs);
    
    const filtered = await filterRestaurants(prefs, location);
    filteredRestaurants.set(filtered);
    currentView = 'results';
  }
  
  function goToGame() {
    currentView = 'game';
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
    gameType = '';
    result = null;
    isPlaying = false;
  }
  
  // Generate dynamic wheel segments based on filtered restaurant count
  function generateWheelStyle() {
    console.log('PickerOverlay: Generating wheel style, filtered restaurant count:', filtered.length);
    const segmentCount = Math.min(filtered.length, 12);
    if (segmentCount === 0) {
      console.log('No filtered restaurants, using default style');
      return 'background: conic-gradient(#ff6b6b 0deg 360deg);';
    }
    
    const colors = [
      '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', 
      '#feca57', '#ff9ff3', '#a8e6cf', '#dda0dd',
      '#98d8c8', '#f7dc6f', '#bb8fce', '#85c1e9'
    ];
    
    let gradientStops = [];
    const degreesPerSegment = 360 / segmentCount;
    
    for (let i = 0; i < segmentCount; i++) {
      const startDegree = i * degreesPerSegment;
      const endDegree = (i + 1) * degreesPerSegment;
      const color = colors[i % colors.length];
      
      gradientStops.push(`${color} ${startDegree}deg ${endDegree}deg`);
    }
    
    console.log('PickerOverlay: Generated gradient:', gradientStops.join(', '));
    return `background: conic-gradient(${gradientStops.join(', ')});`;
  }
  
  // Generate positioning for individual segment text
  function generateSegmentStyle(index, totalSegments) {
    const degreesPerSegment = 360 / totalSegments;
    const angle = (index * degreesPerSegment) + (degreesPerSegment / 2);
    const radius = 120; // Distance from center
    
    const x = Math.cos((angle - 90) * Math.PI / 180) * radius;
    const y = Math.sin((angle - 90) * Math.PI / 180) * radius;
    
    return `
      transform: translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${angle}deg);
    `;
  }
  
  function backToPreferences() {
    currentView = 'preferences';
  }
  
  function backToResults() {
    currentView = 'results';
    gameType = '';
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
    
    {#if currentView === 'preferences'}
      <h2 class="title">🔍 {t.preferences}</h2>
      
      <div class="preference-section">
        <h3>{t.foodType}</h3>
        <div class="options-grid">
          {#each foodTypes as type}
            <button 
              class="option-btn {prefs.foodType === type ? 'selected' : ''}"
              on:click={() => selectOption('foodType', type)}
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
      
    {:else if currentView === 'results'}
      <div class="results-header">
        <button class="back-btn btn-secondary" on:click={backToPreferences}>← 返回</button>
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
                <span class="price">💰 {'$'.repeat(restaurant.price)}</span>
              </div>
            </div>
          </div>
        {/each}
      </div>
      
    {:else if currentView === 'game'}
      <div class="game-header">
        <button class="back-btn btn-secondary" on:click={backToResults}>← 返回</button>
        <h2 class="title">🎲 命運決定器</h2>
      </div>
      
      {#if !gameType}
        <div class="games-grid">
          <button class="game-option" on:click={() => selectGame('wheel')}>
            <div class="game-icon">🎡</div>
            <span>轉盤決定</span>
          </button>
          
          <button class="game-option" on:click={() => selectGame('dice')}>
            <div class="game-icon">🎲</div>
            <span>擲骰子</span>
          </button>
          
          <button class="game-option" on:click={() => selectGame('coin')}>
            <div class="game-icon">🪙</div>
            <span>拋硬幣</span>
          </button>
          
          <button class="game-option" on:click={() => selectGame('cards')}>
            <div class="game-icon">🃏</div>
            <span>抽卡片</span>
          </button>
        </div>
      {:else}
        <button class="reset-btn btn-secondary" on:click={resetGame}>← 重新選擇</button>
        
        <div class="game-area">
          {#if gameType === 'wheel'}
            {#if filtered.length === 0}
              <div class="no-restaurants">
                <p>🍽️ No restaurants to display on wheel</p>
                <p>Please adjust your filters</p>
              </div>
            {:else}
              <div class="wheel-container">
                <div class="wheel {isPlaying ? 'spinning' : ''}" style="{generateWheelStyle()}">
                  <div class="wheel-center">🎯</div>
                  <div class="wheel-pointer">📍</div>
                  {#each filtered.slice(0, Math.min(filtered.length, 12)) as restaurant, index}
                    <div class="wheel-segment" style="{generateSegmentStyle(index, Math.min(filtered.length, 12))}">
                      <span class="segment-text">{restaurant.name.length > 15 ? restaurant.name.substring(0, 15) + '...' : restaurant.name}</span>
                    </div>
                  {/each}
                </div>
              </div>
              <div class="wheel-info">
                <p>🍽️ {Math.min(filtered.length, 12)} restaurants on the wheel</p>
                {#if filtered.length > 12}
                  <p class="more-info">+ {filtered.length - 12} more in the pool</p>
                {/if}
              </div>
            {/if}
          {:else if gameType === 'dice'}
            <div class="dice {isPlaying ? 'rolling' : ''}">
              <div class="dice-face">🎲</div>
            </div>
          {:else if gameType === 'coin'}
            <div class="coin {isPlaying ? 'flipping' : ''}">
              <div class="coin-side">🪙</div>
            </div>
          {:else if gameType === 'cards'}
            <div class="card-deck {isPlaying ? 'shuffling' : ''}">
              <div class="card">🃏</div>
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
            <div class="result-card">
              <h3>🎉 命運選擇了：</h3>
              <div class="selected-restaurant">
                <h2>{result.name}</h2>
                <p>{result.address}</p>
                <div class="restaurant-details">
                  <span>⭐ {result.rating}</span>
                  <span>💰 {'$'.repeat(result.price)}</span>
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
  
  .results-header, .game-header {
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
  
  .apply-btn, .game-btn {
    width: 100%;
    margin-top: 15px;
  }
  
  .restaurant-list {
    max-height: 300px;
    overflow-y: auto;
    margin-top: 15px;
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
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
  }
  
  .wheel.spinning {
    animation: wheelSpin 3s ease-out;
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
    box-shadow: 0 5px 15px rgba(0,0,0,0.3);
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
    text-shadow: 1px 1px 2px rgba(0,0,0,0.7);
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
  }  .dice {
    width: 80px;
    height: 80px;
    background: #fff;
    border-radius: 10px;
    margin: 20px auto;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
  }
  
  .dice.rolling {
    animation: roll 2s ease-out;
  }
  
  .coin {
    width: 80px;
    height: 80px;
    margin: 20px auto;
    background: #ffd93d;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
  }
  
  .coin.flipping {
    animation: flip 2s ease-out;
  }
  
  .card-deck {
    margin: 20px auto;
    width: 60px;
  }
  
  .card {
    width: 60px;
    height: 90px;
    background: #fff;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    margin: 0 auto;
  }
  
  .card-deck.shuffling .card {
    animation: shuffle 2s ease-out;
  }
  
  .play-btn {
    margin-top: 20px;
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
  
  @keyframes wheelSpin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(1800deg); }
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(1440deg); }
  }
  
  @keyframes roll {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  @keyframes flip {
    0% { transform: rotateY(0deg); }
    100% { transform: rotateY(1800deg); }
  }
  
  @keyframes shuffle {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-20px); }
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
  
    @media (max-width: 768px) {
    .container {
      padding: 10px;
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