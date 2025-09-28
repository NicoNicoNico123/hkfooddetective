# HK Food Detective | 陣間食乜嘢

A fun and interactive Hong Kong restaurant finder app built for the AWS AI Hackathon. This app combines AI-powered restaurant recommendations with entertaining decision-making games.

![HK Food Detective](https://img.shields.io/badge/Status-Ready%20for%20Demo-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)
![Svelte](https://img.shields.io/badge/Svelte-4.0-orange)
![Vite](https://img.shields.io/badge/Vite-5.0-purple)

## 🎯 Features

### 🔍 Smart Restaurant Detection
- AI-powered filtering based on user preferences
- Food type, budget, group size, and distance filtering
- Real-time location-based recommendations
- Browser localStorage caching for instant loading

### 🎲 Fun Decision Games
- **Spin the Wheel**: Dynamic wheel with restaurant segments (up to 12 restaurants visible)
- **Roll the Dice**: Dice-based random selection
- **Flip the Coin**: Simple heads or tails decision
- **Draw Cards**: Card-based selection game

### 🗺️ Interactive Map View
- Visual map display of nearby restaurants
- Clickable markers with restaurant details
- User location tracking and centering
- Dynamic restaurant loading around current location

### 🌐 Bilingual Support
- Full Chinese (Traditional) and English support
- Hong Kong local tone and expressions
- Easy language switching

### 📱 Mobile-First Design
- Responsive design optimized for mobile devices
- Smooth animations and transitions
- Detective theme with modern glass-effect UI

## 🚀 Technology Stack

- **Frontend**: Svelte + Vite
- **Mapping**: Leaflet.js
- **Styling**: CSS3 with animations
- **Language**: JavaScript (ES6+)
- **Storage**: Browser localStorage
- **Server**: Express.js (optional - works offline)

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd awshack
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:3000`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

```
src/
├── components/          # Svelte components
│   ├── Home.svelte     # Landing page
│   ├── Preferences.svelte  # User preference selection
│   ├── Results.svelte  # Restaurant results display
│   ├── GamePicker.svelte   # Decision games
│   └── MapView.svelte  # Interactive map
├── stores/             # Svelte stores for state management
│   ├── app.js         # Main application state
│   └── language.js    # Language and translations
├── utils/             # Utility functions
│   └── restaurants.js # Restaurant data and filtering
├── App.svelte         # Main app component
├── main.js           # Entry point
└── app.css           # Global styles
```

## Features in Detail

### Restaurant Filtering
The app filters restaurants based on:
- **Cuisine Type**: Cantonese, Western, Japanese, Korean, Thai, Italian, Fast Food, Cafe
- **Budget Range**: Under $100, $200, $500, or over $500
- **Group Size**: 1 person, 2 people, 3-4 people, 5+ people
- **Distance**: Within 500m, 1km, 2km, or 5km

### Decision Games
Each game provides a fun way to randomly select from filtered restaurants:
- Animated spinning wheel with colorful segments
- Rolling dice with 3D effects
- Coin flipping with realistic physics
- Card shuffling and drawing mechanics

### Map Integration
- Uses OpenStreetMap tiles via Leaflet.js
- Shows user location and nearby restaurants
- Interactive popups with restaurant information
- Responsive design for mobile devices

## AWS Integration Opportunities

This app is designed to integrate with AWS services:
- **Amazon Q Developer**: For enhanced AI-powered recommendations
- **AWS Lambda**: For serverless restaurant data processing
- **Amazon Location Service**: For advanced geolocation features
- **Amazon Translate**: For additional language support
- **AWS Amplify**: For easy deployment and hosting

## Contributing

This project was created for the AWS AI Hackathon Hong Kong 2024. Contributions and improvements are welcome!

## License

MIT License - feel free to use this project for your own restaurant discovery adventures!

## 🎮 How to Use

1. **Open the app** and see restaurants immediately loaded on the map
2. **Click the search button** (🔍) to filter restaurants
3. **Set your preferences**: food type, budget, group size, distance
4. **Apply filters** to see restaurants matching your criteria
5. **Go to games** and choose your decision method:
   - **Spin the Wheel** (轉盤決定): Dynamic wheel showing your filtered restaurants
   - **Roll the Dice** (擲骰子): Classic dice decision
   - **Flip the Coin** (拋硬幣): Simple heads/tails
   - **Draw Cards** (抽卡片): Card-based selection
6. **Let fate decide** where to eat! 🍽️

## 🌟 Demo Features

- **Instant Loading**: Restaurants appear immediately using localStorage
- **Dynamic Wheel**: Wheel segments change based on your filtered results
- **Universal Location**: Works anywhere in the world, not just Hong Kong
- **Offline Ready**: No server required - works completely in browser
- **Mobile Optimized**: Perfect for on-the-go restaurant decisions

## 📱 Screenshots

*Screenshots would go here - showing the map view, preference selection, and the dynamic spin wheel in action*

---

**Built with ❤️ for the AWS AI Hackathon Hong Kong 2024**

MIT License - see LICENSE file for details.

## Acknowledgments

- AWS AI Hackathon Hong Kong 2024
- OpenStreetMap contributors
- Leaflet.js community
- Svelte community