<script>
  import { currentStep } from '../stores/app.js';
  import { currentLanguage, translations } from '../stores/language.js';
  
  let lang;
  currentLanguage.subscribe(value => lang = value);
  
  $: t = translations[lang];
  
  function startDetective() {
    currentStep.set('preferences');
  }
  
  function toggleLanguage() {
    currentLanguage.set(lang === 'zh' ? 'en' : 'zh');
  }
</script>

<div class="home detective-bg fade-in">
  <div class="language-toggle">
    <button class="btn-secondary" on:click={toggleLanguage}>
      {lang === 'zh' ? t.english : t.chinese}
    </button>
  </div>
  
  <div class="hero">
    <div class="magnifying-glass">
      <div class="glass-circle">
        <div class="handle"></div>
        <div class="sparkle sparkle-1"></div>
        <div class="sparkle sparkle-2"></div>
        <div class="sparkle sparkle-3"></div>
      </div>
    </div>
    
    <h1 class="title slide-up">{t.title}</h1>
    <p class="subtitle slide-up">{t.subtitle}</p>
    
    <button class="btn-primary start-btn slide-up" on:click={startDetective}>
      🔍 {t.startDetective}
    </button>
  </div>
  
  <div class="floating-elements">
    <div class="floating-icon icon-1">🍜</div>
    <div class="floating-icon icon-2">🥟</div>
    <div class="floating-icon icon-3">🍛</div>
    <div class="floating-icon icon-4">🍕</div>
  </div>
</div>

<style>
  .home {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
    padding: 20px;
  }
  
  .language-toggle {
    position: absolute;
    top: 20px;
    right: 20px;
    z-index: 10;
  }
  
  .hero {
    text-align: center;
    z-index: 2;
  }
  
  .magnifying-glass {
    margin-bottom: 30px;
    position: relative;
  }
  
  .glass-circle {
    width: 120px;
    height: 120px;
    border: 6px solid #ffd93d;
    border-radius: 50%;
    position: relative;
    margin: 0 auto;
    background: rgba(255, 217, 61, 0.1);
    animation: float 3s ease-in-out infinite;
  }
  
  .handle {
    width: 6px;
    height: 40px;
    background: #ffd93d;
    position: absolute;
    bottom: -35px;
    right: -15px;
    transform: rotate(45deg);
    border-radius: 3px;
  }
  
  .sparkle {
    position: absolute;
    width: 8px;
    height: 8px;
    background: #fff;
    border-radius: 50%;
    animation: sparkle 2s ease-in-out infinite;
  }
  
  .sparkle-1 { top: 20px; left: 30px; animation-delay: 0s; }
  .sparkle-2 { top: 40px; right: 25px; animation-delay: 0.7s; }
  .sparkle-3 { bottom: 30px; left: 40px; animation-delay: 1.4s; }
  
  .title {
    font-size: 2.5rem;
    margin: 20px 0 10px;
    background: linear-gradient(45deg, #ffd93d, #ff6b6b);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    font-weight: bold;
  }
  
  .subtitle {
    font-size: 1.2rem;
    margin-bottom: 40px;
    opacity: 0.8;
  }
  
  .start-btn {
    font-size: 1.1rem;
    padding: 15px 30px;
    animation-delay: 0.3s;
  }
  
  .floating-elements {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 1;
  }
  
  .floating-icon {
    position: absolute;
    font-size: 2rem;
    animation: floatAround 8s ease-in-out infinite;
    opacity: 0.6;
  }
  
  .icon-1 {
    top: 20%;
    left: 10%;
    animation-delay: 0s;
  }
  
  .icon-2 {
    top: 30%;
    right: 15%;
    animation-delay: 2s;
  }
  
  .icon-3 {
    bottom: 30%;
    left: 20%;
    animation-delay: 4s;
  }
  
  .icon-4 {
    bottom: 20%;
    right: 10%;
    animation-delay: 6s;
  }
  
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
  }
  
  @keyframes sparkle {
    0%, 100% { opacity: 0; transform: scale(0); }
    50% { opacity: 1; transform: scale(1); }
  }
  
  @keyframes floatAround {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    25% { transform: translateY(-20px) rotate(90deg); }
    50% { transform: translateY(-10px) rotate(180deg); }
    75% { transform: translateY(-30px) rotate(270deg); }
  }
  
  @media (max-width: 768px) {
    .title {
      font-size: 2rem;
    }
    
    .glass-circle {
      width: 100px;
      height: 100px;
    }
    
    .floating-icon {
      font-size: 1.5rem;
    }
  }
</style>