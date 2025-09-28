<script>
  import { currentStep, restaurants, isLoading } from '../stores/app.js';
  import { currentLanguage, translations } from '../stores/language.js';
  
  let lang;
  let restaurantList = [];
  let loading = false;
  
  currentLanguage.subscribe(value => lang = value);
  restaurants.subscribe(value => restaurantList = value);
  isLoading.subscribe(value => loading = value);
  
  $: t = translations[lang];
  
  function goToGame() {
    currentStep.set('game');
  }
  
  function goToMap() {
    currentStep.set('map');
  }
  
  function goBack() {
    currentStep.set('preferences');
  }
  
  function getRatingStars(rating) {
    const stars = Math.round(rating);
    return '⭐'.repeat(stars);
  }
  
  function getPriceSymbol(price) {
    return '$'.repeat(price);
  }
</script>

<div class="results detective-bg fade-in">
  <div class="container">
    <button class="back-btn btn-secondary" on:click={goBack}>← 返回</button>
    
    {#if loading}
      <div class="loading-section">
        <div class="detective-loading">
          <div class="magnifying-glass-loader">
            <div class="glass-circle-loader"></div>
            <div class="handle-loader"></div>
          </div>
          <p class="loading-text">{t.detectingRestaurants}</p>
        </div>
      </div>
    {:else}
      <h2 class="title slide-up">
        🎯 {t.foundRestaurants.replace('{count}', restaurantList.length)}
      </h2>
      
      <div class="action-buttons slide-up">
        <button class="btn-primary" on:click={goToGame}>
          🎲 開始遊戲決定
        </button>
        <button class="btn-secondary" on:click={goToMap}>
          🗺️ {t.mapView}
        </button>
      </div>
      
      <div class="restaurant-list slide-up">
        {#each restaurantList as restaurant}
          <div class="restaurant-card glass-effect">
            <div class="restaurant-info">
              <h3 class="restaurant-name">{restaurant.name}</h3>
              <p class="restaurant-address">{restaurant.address}</p>
              <div class="restaurant-meta">
                <span class="rating">{getRatingStars(restaurant.rating)} {restaurant.rating}</span>
                <span class="price">{getPriceSymbol(restaurant.price)}</span>
              </div>
            </div>
            <div class="restaurant-type">
              {t[restaurant.type] || restaurant.type}
            </div>
          </div>
        {/each}
      </div>
    {/if}
  </div>
</div>

<style>
  .results {
    min-height: 100vh;
    padding: 20px;
  }
  
  .container {
    max-width: 600px;
    margin: 0 auto;
  }
  
  .back-btn {
    margin-bottom: 20px;
  }
  
  .title {
    text-align: center;
    font-size: 1.8rem;
    margin-bottom: 30px;
    background: linear-gradient(45deg, #ffd93d, #ff6b6b);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  
  .loading-section {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 60vh;
  }
  
  .detective-loading {
    text-align: center;
  }
  
  .magnifying-glass-loader {
    position: relative;
    margin-bottom: 20px;
  }
  
  .glass-circle-loader {
    width: 80px;
    height: 80px;
    border: 4px solid #ffd93d;
    border-top: 4px solid transparent;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto;
  }
  
  .handle-loader {
    width: 4px;
    height: 30px;
    background: #ffd93d;
    position: absolute;
    bottom: -25px;
    right: 10px;
    transform: rotate(45deg);
    border-radius: 2px;
  }
  
  .loading-text {
    font-size: 1.2rem;
    color: #ffd93d;
    animation: pulse 1.5s ease-in-out infinite;
  }
  
  .action-buttons {
    display: flex;
    gap: 15px;
    margin-bottom: 30px;
    justify-content: center;
  }
  
  .restaurant-list {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }
  
  .restaurant-card {
    padding: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: transform 0.3s ease;
  }
  
  .restaurant-card:hover {
    transform: translateY(-5px);
  }
  
  .restaurant-info {
    flex: 1;
  }
  
  .restaurant-name {
    margin: 0 0 5px 0;
    font-size: 1.2rem;
    color: #ffd93d;
  }
  
  .restaurant-address {
    margin: 0 0 10px 0;
    opacity: 0.8;
    font-size: 0.9rem;
  }
  
  .restaurant-meta {
    display: flex;
    gap: 15px;
    font-size: 0.9rem;
  }
  
  .rating {
    color: #ffd93d;
  }
  
  .price {
    color: #ff6b6b;
  }
  
  .restaurant-type {
    background: rgba(255, 107, 107, 0.2);
    padding: 5px 10px;
    border-radius: 15px;
    font-size: 0.8rem;
    color: #ff6b6b;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
  
  @media (max-width: 768px) {
    .action-buttons {
      flex-direction: column;
    }
    
    .restaurant-card {
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
    }
  }
</style>