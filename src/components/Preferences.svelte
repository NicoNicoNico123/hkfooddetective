<script>
  import { currentStep, userPreferences, userLocation, restaurants, isLoading } from '../stores/app.js';
  import { currentLanguage, translations } from '../stores/language.js';
  import { filterRestaurants, getUserLocation } from '../utils/restaurants.js';
  
  let lang;
  let prefs = {};
  
  currentLanguage.subscribe(value => lang = value);
  userPreferences.subscribe(value => prefs = value);
  
  $: t = translations[lang];
  
  const foodTypes = ['any', 'cantonese', 'western', 'japanese', 'korean', 'thai', 'italian', 'fastfood', 'cafe'];
  const budgets = ['any', 'under100', 'under200', 'under500', 'over500'];
  const people = ['any', 'person1', 'person2', 'person3', 'person5'];
  const distances = ['any', 'within500m', 'within1km', 'within2km', 'within5km'];
  
  function selectOption(category, value) {
    prefs[category] = value;
    userPreferences.set(prefs);
  }
  
  async function startDetection() {
    isLoading.set(true);
    
    try {
      const location = await getUserLocation();
      userLocation.set(location);
      
      const filtered = await filterRestaurants(prefs, location);
      restaurants.set(filtered);
      
      setTimeout(() => {
        isLoading.set(false);
        currentStep.set('results');
      }, 2000);
    } catch (error) {
      console.error('Error getting location:', error);
      isLoading.set(false);
    }
  }
  
  function goBack() {
    currentStep.set('home');
  }
</script>

<div class="preferences detective-bg fade-in">
  <div class="container">
    <button class="back-btn btn-secondary" on:click={goBack}>← 返回</button>
    
    <h2 class="title slide-up">🔍 {t.preferences}</h2>
    
    <div class="preference-section slide-up">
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
    
    <div class="preference-section slide-up">
      <h3>{t.budget}</h3>
      <div class="options-grid">
        {#each budgets as budget}
          <button 
            class="option-btn {prefs.budget === budget ? 'selected' : ''}"
            on:click={() => selectOption('budget', budget)}
          >
            {t[budget]}
          </button>
        {/each}
      </div>
    </div>
    
    <div class="preference-section slide-up">
      <h3>{t.people}</h3>
      <div class="options-grid">
        {#each people as person}
          <button 
            class="option-btn {prefs.people === person ? 'selected' : ''}"
            on:click={() => selectOption('people', person)}
          >
            {t[person]}
          </button>
        {/each}
      </div>
    </div>
    
    <div class="preference-section slide-up">
      <h3>{t.distance}</h3>
      <div class="options-grid">
        {#each distances as distance}
          <button 
            class="option-btn {prefs.distance === distance ? 'selected' : ''}"
            on:click={() => selectOption('distance', distance)}
          >
            {t[distance]}
          </button>
        {/each}
      </div>
    </div>
    
    <button class="btn-primary detect-btn slide-up" on:click={startDetection}>
      🔍 {t.detectingRestaurants}
    </button>
  </div>
</div>

<style>
  .preferences {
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
    font-size: 2rem;
    margin-bottom: 30px;
    background: linear-gradient(45deg, #ffd93d, #ff6b6b);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  
  .preference-section {
    margin-bottom: 30px;
    padding: 20px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 15px;
    backdrop-filter: blur(10px);
  }
  
  .preference-section h3 {
    margin-bottom: 15px;
    color: #ffd93d;
  }
  
  .options-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 10px;
  }
  
  .option-btn {
    padding: 10px 15px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    background: rgba(255, 255, 255, 0.1);
    color: white;
    border-radius: 20px;
    cursor: pointer;
    transition: all 0.3s ease;
    font-size: 0.9rem;
  }
  
  .option-btn:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: translateY(-2px);
  }
  
  .option-btn.selected {
    background: linear-gradient(45deg, #ff6b6b, #ffd93d);
    border-color: #ffd93d;
    color: #1a1a2e;
    font-weight: bold;
  }
  
  .detect-btn {
    width: 100%;
    margin-top: 20px;
    font-size: 1.1rem;
    padding: 15px;
  }
  
  @media (max-width: 768px) {
    .options-grid {
      grid-template-columns: repeat(2, 1fr);
    }
    
    .option-btn {
      font-size: 0.8rem;
      padding: 8px 12px;
    }
  }
</style>