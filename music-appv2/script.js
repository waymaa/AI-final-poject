// Music App JavaScript - Modern 2025 Design with Deezer API Integration

class MusicApp {
    constructor() {
        this.isPlaying = false;
        this.currentTrack = 0;
        this.volume = 0.7;
        this.currentTime = 0;
        this.duration = 30; // 30 seconds for preview
        this.tracks = [];
        this.currentAudio = null;
        this.deezerAPI = new DeezerAPI();
        this.searchModal = null;
        this.currentFilter = 'tracks';
        this.lastSearchQuery = '';
        
        this.init();
    }

    async init() {
        this.setupEventListeners();
        this.setupSearchModal();
        this.setupAudioVisualizer();
        this.setupParticleAnimation();
        
        // Load popular tracks on startup
        await this.loadPopularTracks();
        
        this.updateTrackInfo();
        this.startProgressAnimation();
    }

    setupEventListeners() {
        // Play/Pause button
        const playBtn = document.getElementById('playBtn');
        if (playBtn) {
            playBtn.addEventListener('click', () => this.togglePlay());
        }

        // Previous/Next buttons
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        if (prevBtn) prevBtn.addEventListener('click', () => this.previousTrack());
        if (nextBtn) nextBtn.addEventListener('click', () => this.nextTrack());

        // Progress bar
        const progressBar = document.querySelector('.progress-bar');
        if (progressBar) {
            progressBar.addEventListener('click', (e) => this.seekTo(e));
        }

        // Volume control
        const volumeSlider = document.querySelector('.volume-slider');
        if (volumeSlider) {
            volumeSlider.addEventListener('click', (e) => this.setVolume(e));
        }

        // Album art click
        const albumArt = document.querySelector('.album-art');
        if (albumArt) {
            albumArt.addEventListener('click', () => this.togglePlay());
        }

        // CTA Button
        const ctaButton = document.getElementById('ctaButton');
        if (ctaButton) {
            ctaButton.addEventListener('click', () => this.scrollToPlayer());
        }

        // Shuffle button
        const shuffleBtn = document.querySelector('.shuffle-btn');
        if (shuffleBtn) {
            shuffleBtn.addEventListener('click', () => this.shufflePlaylist());
        }

        // Search functionality
        const searchLink = document.getElementById('searchLink');
        if (searchLink) {
            searchLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.openSearchModal();
            });
        }
    }

    async togglePlay() {
        if (!this.tracks.length) return;

        this.isPlaying = !this.isPlaying;
        const playBtn = document.getElementById('playBtn');
        const playIcon = playBtn.querySelector('i');
        
        if (this.isPlaying) {
            playIcon.className = 'fas fa-pause';
            this.startEqualizer();
            this.startVinylAnimation();
            
            // Play audio if available
            if (this.currentAudio) {
                try {
                    await this.currentAudio.play();
                } catch (error) {
                    console.log('Audio play failed:', error);
                }
            }
        } else {
            playIcon.className = 'fas fa-play';
            this.stopEqualizer();
            this.stopVinylAnimation();
            
            // Pause audio
            if (this.currentAudio) {
                this.currentAudio.pause();
            }
        }

        // Update all play buttons in playlist
        this.updatePlaylistButtons();
    }

    async playTrack(index) {
        if (!this.tracks[index]) return;

        this.currentTrack = index;
        this.currentTime = 0;
        
        // Stop current audio
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio = null;
        }

        // Create new audio element for preview
        const track = this.tracks[index];
        if (track.preview) {
            this.currentAudio = new Audio(track.preview);
            this.currentAudio.volume = this.volume;
            this.currentAudio.crossOrigin = "anonymous";
            
            // Set up audio event listeners
            this.currentAudio.addEventListener('loadedmetadata', () => {
                this.duration = this.currentAudio.duration || 30;
                this.updateProgressBar();
            });

            this.currentAudio.addEventListener('timeupdate', () => {
                if (this.currentAudio) {
                    this.currentTime = this.currentAudio.currentTime;
                    this.updateProgressBar();
                }
            });

            this.currentAudio.addEventListener('ended', () => {
                this.nextTrack();
            });

            this.currentAudio.addEventListener('error', (e) => {
                console.log('Audio error:', e);
            });
        }

        this.isPlaying = true;
        this.updateTrackInfo();
        this.updatePlayButton();
        this.startEqualizer();
        this.startVinylAnimation();
        this.highlightCurrentTrack();

        // Try to play the audio
        if (this.currentAudio) {
            try {
                await this.currentAudio.play();
            } catch (error) {
                console.log('Audio play failed:', error);
            }
        }
    }

    previousTrack() {
        this.currentTrack = (this.currentTrack - 1 + this.tracks.length) % this.tracks.length;
        this.updateTrackInfo();
        this.highlightCurrentTrack();
    }

    nextTrack() {
        this.currentTrack = (this.currentTrack + 1) % this.tracks.length;
        this.updateTrackInfo();
        this.highlightCurrentTrack();
    }

    updateTrackInfo() {
        if (!this.tracks.length) return;
        
        const track = this.tracks[this.currentTrack];
        
        const trackTitle = document.getElementById('trackTitle');
        const trackArtist = document.getElementById('trackArtist');
        const albumArt = document.getElementById('albumArt');
        const totalTime = document.getElementById('totalTime');
        
        if (trackTitle) trackTitle.textContent = track.title || track.titleShort || 'Unknown Track';
        if (trackArtist) trackArtist.textContent = track.artist?.name || 'Unknown Artist';
        if (albumArt) albumArt.src = track.album?.cover || track.image || 'https://via.placeholder.com/300x300?text=No+Image';
        if (totalTime) totalTime.textContent = track.durationFormatted || '0:30';
    }

    updatePlayButton() {
        const playBtn = document.getElementById('playBtn');
        const playIcon = playBtn.querySelector('i');
        
        if (this.isPlaying) {
            playIcon.className = 'fas fa-pause';
        } else {
            playIcon.className = 'fas fa-play';
        }
    }

    updatePlaylistButtons() {
        const playlistItems = document.querySelectorAll('.playlist-item .track-play i');
        playlistItems.forEach((playButton, index) => {
            if (index === this.currentTrack && this.isPlaying) {
                playButton.className = 'fas fa-pause';
            } else {
                playButton.className = 'fas fa-play';
            }
        });
    }

    highlightCurrentTrack() {
        const playlistItems = document.querySelectorAll('.playlist-item');
        playlistItems.forEach((item, index) => {
            if (index === this.currentTrack) {
                item.style.background = 'rgba(255, 107, 107, 0.2)';
                item.style.borderLeft = '4px solid var(--primary-color)';
            } else {
                item.style.background = '';
                item.style.borderLeft = '';
            }
        });
    }

    // New methods for Deezer API integration
    async loadPopularTracks() {
        try {
            this.showPlaylistLoading(true);
            const tracks = await this.deezerAPI.getPopularTracks(20);
            this.tracks = tracks;
            this.renderPlaylist();
            this.showPlaylistLoading(false);
            
            if (tracks.length > 0) {
                this.updateTrackInfo();
            }
        } catch (error) {
            console.error('Error loading popular tracks:', error);
            this.showPlaylistLoading(false);
            this.loadFallbackTracks();
        }
    }

    loadFallbackTracks() {
        // Fallback tracks if API fails
        this.tracks = [
            {
                title: "Midnight Dreams",
                artist: { name: "Luna Echo" },
                album: { cover: "https://source.unsplash.com/300x300/?electronic,music,album" },
                durationFormatted: "3:45",
                preview: null
            },
            {
                title: "Cosmic Journey",
                artist: { name: "Stellar Waves" },
                album: { cover: "https://source.unsplash.com/300x300/?ambient,space,music" },
                durationFormatted: "4:12",
                preview: null
            },
            {
                title: "Neon Lights",
                artist: { name: "Digital Pulse" },
                album: { cover: "https://source.unsplash.com/300x300/?neon,synthwave,music" },
                durationFormatted: "3:28",
                preview: null
            },
            {
                title: "Future Bass",
                artist: { name: "Quantum Beats" },
                album: { cover: "https://source.unsplash.com/300x300/?future,bass,music" },
                durationFormatted: "3:56",
                preview: null
            }
        ];
        this.renderPlaylist();
        this.updateTrackInfo();
    }

    renderPlaylist() {
        const playlistContainer = document.querySelector('.playlist-container');
        if (!playlistContainer) return;

        playlistContainer.innerHTML = '';

        this.tracks.forEach((track, index) => {
            const playlistItem = document.createElement('div');
            playlistItem.className = 'playlist-item';
            playlistItem.dataset.track = index;

            playlistItem.innerHTML = `
                <div class="track-number">${(index + 1).toString().padStart(2, '0')}</div>
                <img src="${track.album?.cover || track.image || 'https://via.placeholder.com/60x60?text=No+Image'}" alt="Track ${index + 1}">
                <div class="track-details">
                    <h4>${track.title || track.titleShort || 'Unknown Track'}</h4>
                    <p>${track.artist?.name || 'Unknown Artist'}</p>
                </div>
                <div class="track-duration">${track.durationFormatted || '0:30'}</div>
                <button class="track-play">
                    <i class="fas fa-play"></i>
                </button>
            `;

            // Add click event listener
            playlistItem.addEventListener('click', () => this.playTrack(index));

            playlistContainer.appendChild(playlistItem);
        });
    }

    showPlaylistLoading(show) {
        let loadingElement = document.querySelector('.playlist-loading');
        
        if (show && !loadingElement) {
            loadingElement = document.createElement('div');
            loadingElement.className = 'playlist-loading active';
            loadingElement.innerHTML = `
                <div class="loading-spinner"></div>
                <p>Loading tracks...</p>
            `;
            
            const playlistContainer = document.querySelector('.playlist-container');
            if (playlistContainer) {
                playlistContainer.appendChild(loadingElement);
            }
        } else if (!show && loadingElement) {
            loadingElement.remove();
        }
    }

    // Search Modal functionality
    setupSearchModal() {
        this.searchModal = document.getElementById('searchModal');
        const closeSearch = document.getElementById('closeSearch');
        const searchBtn = document.getElementById('searchBtn');
        const searchInput = document.getElementById('searchInput');
        const filterBtns = document.querySelectorAll('.filter-btn');

        // Close modal
        if (closeSearch) {
            closeSearch.addEventListener('click', () => this.closeSearchModal());
        }

        // Close on backdrop click
        if (this.searchModal) {
            this.searchModal.addEventListener('click', (e) => {
                if (e.target === this.searchModal) {
                    this.closeSearchModal();
                }
            });
        }

        // Search functionality
        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.performSearch());
        }

        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.performSearch();
                }
            });

            // Real-time search with debounce
            let searchTimeout;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    if (e.target.value.trim().length > 2) {
                        this.performSearch();
                    }
                }, 500);
            });
        }

        // Filter buttons
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentFilter = btn.dataset.filter;
                
                if (this.lastSearchQuery) {
                    this.performSearch();
                }
            });
        });
    }

    openSearchModal() {
        if (this.searchModal) {
            this.searchModal.classList.add('active');
            const searchInput = document.getElementById('searchInput');
            if (searchInput) {
                setTimeout(() => searchInput.focus(), 300);
            }
        }
    }

    closeSearchModal() {
        if (this.searchModal) {
            this.searchModal.classList.remove('active');
        }
    }

    async performSearch() {
        const searchInput = document.getElementById('searchInput');
        const query = searchInput?.value.trim();
        
        if (!query || query.length < 2) return;

        this.lastSearchQuery = query;
        this.showSearchLoading(true);

        try {
            let results;
            
            switch (this.currentFilter) {
                case 'tracks':
                    results = await this.deezerAPI.searchTracks(query, 20);
                    this.renderSearchResults({ tracks: results }, 'tracks');
                    break;
                case 'artists':
                    results = await this.deezerAPI.searchArtists(query, 15);
                    this.renderSearchResults({ artists: results }, 'artists');
                    break;
                case 'albums':
                    results = await this.deezerAPI.searchAlbums(query, 15);
                    this.renderSearchResults({ albums: results }, 'albums');
                    break;
                default:
                    results = await this.deezerAPI.searchAll(query, 10);
                    this.renderSearchResults(results, 'all');
            }
        } catch (error) {
            console.error('Search error:', error);
            this.showSearchError();
        } finally {
            this.showSearchLoading(false);
        }
    }

    renderSearchResults(results, type) {
        const searchContent = document.getElementById('searchContent');
        if (!searchContent) return;

        searchContent.innerHTML = '';

        if (type === 'tracks' && results.tracks?.length) {
            this.renderTrackResults(results.tracks, searchContent);
        } else if (type === 'artists' && results.artists?.length) {
            this.renderArtistResults(results.artists, searchContent);
        } else if (type === 'albums' && results.albums?.length) {
            this.renderAlbumResults(results.albums, searchContent);
        } else if (type === 'all') {
            if (results.tracks?.length) {
                this.renderTrackResults(results.tracks, searchContent, 'Tracks');
            }
            if (results.artists?.length) {
                this.renderArtistResults(results.artists, searchContent, 'Artists');
            }
            if (results.albums?.length) {
                this.renderAlbumResults(results.albums, searchContent, 'Albums');
            }
        }

        if (searchContent.innerHTML === '') {
            this.showNoResults();
        }
    }

    renderTrackResults(tracks, container, title = null) {
        const section = document.createElement('div');
        section.className = 'search-section';
        
        if (title) {
            section.innerHTML = `<h3><i class="fas fa-music"></i> ${title}</h3>`;
        }

        const grid = document.createElement('div');
        grid.className = 'search-grid tracks';

        tracks.forEach(track => {
            const item = document.createElement('div');
            item.className = 'search-item track';
            item.innerHTML = `
                <img src="${track.album?.cover || 'https://via.placeholder.com/50x50?text=No+Image'}" alt="${track.title}">
                <div class="search-item-info">
                    <h4>${track.title || track.titleShort}</h4>
                    <p>${track.artist?.name}</p>
                    <p>${track.album?.title}</p>
                </div>
                <div class="search-item-duration">${track.durationFormatted}</div>
                <button class="search-item-play">
                    <i class="fas fa-play"></i>
                </button>
            `;

            // Add to playlist functionality
            item.addEventListener('click', () => {
                this.addTrackToPlaylist(track);
                this.closeSearchModal();
            });

            grid.appendChild(item);
        });

        section.appendChild(grid);
        container.appendChild(section);
    }

    renderArtistResults(artists, container, title = null) {
        const section = document.createElement('div');
        section.className = 'search-section';
        
        if (title) {
            section.innerHTML = `<h3><i class="fas fa-user"></i> ${title}</h3>`;
        }

        const grid = document.createElement('div');
        grid.className = 'search-grid artists';

        artists.forEach(artist => {
            const item = document.createElement('div');
            item.className = 'search-item artist';
            item.innerHTML = `
                <img src="${artist.picture || 'https://via.placeholder.com/80x80?text=No+Image'}" alt="${artist.name}">
                <div class="search-item-info">
                    <h4>${artist.name}</h4>
                    <p>${artist.nbFan ? `${artist.nbFan.toLocaleString()} fans` : ''}</p>
                </div>
            `;

            // Load artist's top tracks
            item.addEventListener('click', async () => {
                try {
                    const tracks = await this.deezerAPI.getArtistTopTracks(artist.id, 10);
                    this.tracks = tracks;
                    this.renderPlaylist();
                    this.currentTrack = 0;
                    this.updateTrackInfo();
                    this.closeSearchModal();
                } catch (error) {
                    console.error('Error loading artist tracks:', error);
                }
            });

            grid.appendChild(item);
        });

        section.appendChild(grid);
        container.appendChild(section);
    }

    renderAlbumResults(albums, container, title = null) {
        const section = document.createElement('div');
        section.className = 'search-section';
        
        if (title) {
            section.innerHTML = `<h3><i class="fas fa-compact-disc"></i> ${title}</h3>`;
        }

        const grid = document.createElement('div');
        grid.className = 'search-grid albums';

        albums.forEach(album => {
            const item = document.createElement('div');
            item.className = 'search-item album';
            item.innerHTML = `
                <img src="${album.cover || 'https://via.placeholder.com/80x80?text=No+Image'}" alt="${album.title}">
                <div class="search-item-info">
                    <h4>${album.title}</h4>
                    <p>${album.artist?.name}</p>
                    <p>${album.nbTracks} tracks</p>
                </div>
            `;

            // Load album tracks
            item.addEventListener('click', async () => {
                try {
                    const tracks = await this.deezerAPI.getAlbumTracks(album.id);
                    this.tracks = tracks;
                    this.renderPlaylist();
                    this.currentTrack = 0;
                    this.updateTrackInfo();
                    this.closeSearchModal();
                } catch (error) {
                    console.error('Error loading album tracks:', error);
                }
            });

            grid.appendChild(item);
        });

        section.appendChild(grid);
        container.appendChild(section);
    }

    addTrackToPlaylist(track) {
        // Add track to current playlist
        this.tracks.unshift(track);
        this.renderPlaylist();
        
        // Play the new track
        this.playTrack(0);
    }

    showSearchLoading(show) {
        const loading = document.getElementById('searchLoading');
        const content = document.getElementById('searchContent');
        
        if (loading && content) {
            if (show) {
                loading.classList.add('active');
                content.classList.remove('active');
            } else {
                loading.classList.remove('active');
                content.classList.add('active');
            }
        }
    }

    showSearchError() {
        const searchContent = document.getElementById('searchContent');
        if (searchContent) {
            searchContent.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Search Error</h3>
                    <p>Unable to search at the moment. Please try again later.</p>
                </div>
            `;
        }
    }

    showNoResults() {
        const searchContent = document.getElementById('searchContent');
        if (searchContent) {
            searchContent.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search"></i>
                    <h3>No Results Found</h3>
                    <p>Try searching with different keywords.</p>
                </div>
            `;
        }
    }

    seekTo(e) {
        const progressBar = e.currentTarget;
        const rect = progressBar.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        
        this.currentTime = percent * this.duration;
        
        if (this.currentAudio) {
            this.currentAudio.currentTime = this.currentTime;
        }
        
        this.updateProgressBar();
    }

    setVolume(e) {
        const volumeSlider = e.currentTarget;
        const rect = volumeSlider.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        
        this.volume = Math.max(0, Math.min(1, percent));
        
        if (this.currentAudio) {
            this.currentAudio.volume = this.volume;
        }
        
        this.updateVolumeBar();
    }

    updateProgressBar() {
        const progressFill = document.getElementById('progressFill');
        const progressHandle = document.getElementById('progressHandle');
        const currentTimeEl = document.getElementById('currentTime');
        
        const percent = (this.currentTime / this.duration) * 100;
        
        if (progressFill) progressFill.style.width = `${percent}%`;
        if (progressHandle) progressHandle.style.left = `${percent}%`;
        if (currentTimeEl) currentTimeEl.textContent = this.formatTime(this.currentTime);
    }

    updateVolumeBar() {
        const volumeFill = document.getElementById('volumeFill');
        if (volumeFill) {
            volumeFill.style.width = `${this.volume * 100}%`;
        }
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    startProgressAnimation() {
        setInterval(() => {
            if (this.isPlaying && this.currentAudio) {
                // Audio element handles time updates via timeupdate event
                this.updateProgressBar();
            } else if (this.isPlaying && !this.currentAudio) {
                // Fallback for tracks without preview
                this.currentTime += 1;
                if (this.currentTime >= this.duration) {
                    this.nextTrack();
                    this.currentTime = 0;
                }
                this.updateProgressBar();
            }
        }, 1000);
    }

    startEqualizer() {
        const bars = document.querySelectorAll('.equalizer .bar');
        bars.forEach(bar => {
            bar.style.animationPlayState = 'running';
        });
    }

    stopEqualizer() {
        const bars = document.querySelectorAll('.equalizer .bar');
        bars.forEach(bar => {
            bar.style.animationPlayState = 'paused';
        });
    }

    startVinylAnimation() {
        const vinylDisc = document.querySelector('.vinyl-disc');
        if (vinylDisc) {
            vinylDisc.style.animationPlayState = 'running';
        }
    }

    stopVinylAnimation() {
        const vinylDisc = document.querySelector('.vinyl-disc');
        if (vinylDisc) {
            vinylDisc.style.animationPlayState = 'paused';
        }
    }

    scrollToPlayer() {
        const nowPlaying = document.querySelector('.now-playing');
        if (nowPlaying) {
            nowPlaying.scrollIntoView({ behavior: 'smooth' });
        }
    }

    shufflePlaylist() {
        // Simple shuffle animation
        const playlistItems = document.querySelectorAll('.playlist-item');
        playlistItems.forEach((item, index) => {
            setTimeout(() => {
                item.style.transform = 'translateX(-10px)';
                setTimeout(() => {
                    item.style.transform = '';
                }, 200);
            }, index * 100);
        });
    }

    setupAudioVisualizer() {
        const canvas = document.getElementById('visualizer');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = 100;

        const bars = 64;
        const barWidth = canvas.width / bars;

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            if (this.isPlaying) {
                for (let i = 0; i < bars; i++) {
                    const barHeight = Math.random() * canvas.height * 0.8;
                    const hue = (i * 360 / bars + Date.now() * 0.1) % 360;
                    
                    ctx.fillStyle = `hsla(${hue}, 70%, 60%, 0.8)`;
                    ctx.fillRect(i * barWidth, canvas.height - barHeight, barWidth - 2, barHeight);
                }
            }
            
            requestAnimationFrame(animate);
        };

        animate();

        // Resize canvas on window resize
        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
        });
    }

    setupParticleAnimation() {
        const particlesContainer = document.querySelector('.particles');
        if (!particlesContainer) return;

        // Create floating particles
        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.style.position = 'absolute';
            particle.style.width = Math.random() * 4 + 1 + 'px';
            particle.style.height = particle.style.width;
            particle.style.background = `rgba(255, 255, 255, ${Math.random() * 0.5 + 0.1})`;
            particle.style.borderRadius = '50%';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.animation = `float ${Math.random() * 20 + 10}s linear infinite`;
            particle.style.animationDelay = Math.random() * 20 + 's';
            
            particlesContainer.appendChild(particle);
        }
    }
}

// Utility functions for enhanced interactions
class UIEnhancements {
    static init() {
        this.setupScrollEffects();
        this.setupHoverEffects();
        this.setupLoadingAnimations();
    }

    static setupScrollEffects() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        // Observe sections for scroll animations
        const sections = document.querySelectorAll('.now-playing, .playlist-section, .stats-section');
        sections.forEach(section => {
            section.style.opacity = '0';
            section.style.transform = 'translateY(30px)';
            section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(section);
        });
    }

    static setupHoverEffects() {
        // Enhanced hover effects for interactive elements
        const interactiveElements = document.querySelectorAll('.control-btn, .nav-link, .playlist-item');
        
        interactiveElements.forEach(element => {
            element.addEventListener('mouseenter', function() {
                this.style.transform = 'scale(1.05)';
            });
            
            element.addEventListener('mouseleave', function() {
                this.style.transform = '';
            });
        });
    }

    static setupLoadingAnimations() {
        // Stagger animation for playlist items
        const playlistItems = document.querySelectorAll('.playlist-item');
        playlistItems.forEach((item, index) => {
            item.style.opacity = '0';
            item.style.transform = 'translateX(-20px)';
            
            setTimeout(() => {
                item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                item.style.opacity = '1';
                item.style.transform = 'translateX(0)';
            }, index * 100);
        });

        // Animate stats cards
        const statCards = document.querySelectorAll('.stat-card');
        statCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 200 + 1000);
        });
    }
}

// Theme and customization
class ThemeManager {
    static init() {
        this.setupThemeToggle();
        this.setupColorCustomization();
    }

    static setupThemeToggle() {
        // Add theme toggle functionality if needed
        const root = document.documentElement;
        
        // Example: Dynamic color adjustment based on time
        const hour = new Date().getHours();
        if (hour >= 6 && hour < 18) {
            // Day theme adjustments
            root.style.setProperty('--background-dark', '#1a1a2e');
            root.style.setProperty('--background-light', '#2a2a3e');
        } else {
            // Night theme (default)
            root.style.setProperty('--background-dark', '#0a0a0a');
            root.style.setProperty('--background-light', '#1a1a1a');
        }
    }

    static setupColorCustomization() {
        // Dynamic color generation based on album art
        const albumArt = document.getElementById('albumArt');
        if (albumArt) {
            albumArt.addEventListener('load', function() {
                // This would typically extract dominant colors from the image
                // For demo purposes, we'll use random colors
                const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'];
                const randomColor = colors[Math.floor(Math.random() * colors.length)];
                
                document.documentElement.style.setProperty('--primary-color', randomColor);
            });
        }
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    const musicApp = new MusicApp();
    UIEnhancements.init();
    ThemeManager.init();
    
    // Add some extra polish
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});

// Add CSS for body fade-in
document.body.style.opacity = '0';
document.body.style.transition = 'opacity 0.5s ease';

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        // Toggle play/pause with spacebar
        const playBtn = document.getElementById('playBtn');
        if (playBtn) playBtn.click();
    }
});

// Performance optimization
const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// Optimized resize handler
window.addEventListener('resize', debounce(() => {
    // Handle responsive adjustments
    const canvas = document.getElementById('visualizer');
    if (canvas) {
        canvas.width = window.innerWidth;
    }
}, 250));
