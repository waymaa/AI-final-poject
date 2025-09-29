# SoundWave - Modern Music App 2025

A modern, responsive music streaming application built with vanilla JavaScript and integrated with the Deezer Simple API. Experience music like never before with our immersive audio platform featuring real-time search, 30-second track previews, and a beautiful glassmorphism design.

## 🎵 Features

### Core Functionality
- **Real Music Data**: Integration with Deezer's extensive music catalogue
- **30-Second Previews**: Listen to track previews directly in the app
- **Real-time Search**: Search for tracks, artists, and albums with live results
- **Dynamic Playlists**: Load popular tracks, artist top songs, and album tracks
- **Audio Controls**: Full playback controls with progress tracking

### Search & Discovery
- **Multi-filter Search**: Search by tracks, artists, or albums
- **Artist Profiles**: View artist information with fan counts
- **Album Collections**: Browse and play complete albums
- **Popular Charts**: Discover trending music automatically

### User Interface
- **Modern Design**: 2025-inspired UI with glassmorphism effects
- **Responsive Layout**: Works seamlessly on desktop and mobile
- **Audio Visualizer**: Dynamic visual feedback during playback
- **Smooth Animations**: Fluid transitions and hover effects
- **Dark Theme**: Eye-friendly dark interface with gradient accents

## 🚀 Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **API**: Deezer Simple API (JSONP for CORS bypass)
- **Design**: CSS Grid, Flexbox, CSS Animations
- **Audio**: Web Audio API for playback controls
- **Icons**: Font Awesome 6.4.0
- **Fonts**: Google Fonts (Inter)

## 📁 Project Structure

```
music_app/
├── index.html          # Main HTML structure
├── style.css           # Complete styling with animations
├── script.js           # Main application logic
├── deezer-api.js       # Deezer API integration service
└── README.md           # Project documentation
```

## 🛠️ Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/issa-bourasse/music-app.git
   cd music-app
   ```

2. **Open the application**
   - Simply open `index.html` in your web browser
   - Or use a local server for better performance:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx serve .
   ```

3. **Access the app**
   - Direct file: `file:///path/to/music_app/index.html`
   - Local server: `http://localhost:8000`

## 🎯 How to Use

### Getting Started
1. **Discover Music**: The app loads popular tracks automatically on startup
2. **Search**: Click the "Search" link to open the search modal
3. **Filter Results**: Use Tracks, Artists, or Albums filters
4. **Play Music**: Click any track to add it to your playlist and start playing

### Search Features
- **Track Search**: Find specific songs with album artwork and metadata
- **Artist Search**: Discover artists and load their top tracks
- **Album Search**: Browse albums and play complete track listings
- **Real-time Results**: Results appear as you type (with smart debouncing)

### Playback Controls
- **Play/Pause**: Click the main play button or use spacebar
- **Navigation**: Previous/Next track buttons
- **Progress**: Click progress bar to seek to specific time
- **Volume**: Adjust volume with the volume slider

## 🔧 API Integration

### Deezer Simple API
- **Base URL**: `https://api.deezer.com`
- **Rate Limiting**: 50 requests per 5 seconds (automatically managed)
- **CORS Solution**: JSONP implementation for browser compatibility
- **Data Format**: JSON responses with comprehensive metadata

### Available Endpoints
- **Charts**: `/chart/0/tracks` - Popular tracks
- **Search**: `/search/track`, `/search/artist`, `/search/album`
- **Artist Data**: `/artist/{id}`, `/artist/{id}/top`
- **Album Data**: `/album/{id}`, `/album/{id}/tracks`

## 🎨 Design Features

### Visual Elements
- **Glassmorphism**: Modern frosted glass effects
- **Gradient Orbs**: Animated background elements
- **Particle System**: Floating particles for ambiance
- **Audio Visualizer**: Real-time frequency visualization
- **Smooth Transitions**: CSS cubic-bezier animations

### Color Palette
- **Primary**: #ff6b6b (Coral Red)
- **Secondary**: #4ecdc4 (Turquoise)
- **Accent**: #45b7d1 (Sky Blue)
- **Background**: Dark gradients with transparency
- **Text**: White and light gray for contrast

## 🔄 Rate Limiting & Performance

The application implements intelligent rate limiting to respect Deezer's API limits:
- **Queue System**: Requests are queued and processed sequentially
- **Rate Monitoring**: Tracks requests per 5-second window
- **Automatic Throttling**: Prevents API limit violations
- **Error Handling**: Graceful fallbacks for API failures

## 🌟 Browser Compatibility

- **Modern Browsers**: Chrome 80+, Firefox 75+, Safari 13+, Edge 80+
- **Features Used**: ES6+, CSS Grid, Flexbox, Web Audio API
- **Mobile Support**: Responsive design for iOS and Android browsers

## 🚧 Future Enhancements

- **User Accounts**: Save playlists and preferences
- **Social Features**: Share tracks and playlists
- **Offline Mode**: Cache tracks for offline listening
- **Equalizer**: Advanced audio controls
- **Lyrics Integration**: Display synchronized lyrics
- **Recommendation Engine**: AI-powered music suggestions

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

## 📞 Support

If you encounter any issues or have questions, please [open an issue](https://github.com/issa-bourasse/music-app/issues) on GitHub.

---

**Built with ❤️ by [Issa Bourasse](https://github.com/issa-bourasse)**

*Experience the future of music streaming with SoundWave - where technology meets melody.*
