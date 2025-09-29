/**
 * Deezer Simple API Integration
 * Provides access to Deezer's music catalogue without authentication
 */

class DeezerAPI {
    constructor() {
        this.baseURL = 'https://api.deezer.com';
        this.requestQueue = [];
        this.requestCount = 0;
        this.requestWindow = 5000; // 5 seconds
        this.maxRequests = 50; // 50 requests per 5 seconds
        this.lastRequestTime = 0;
        
        // Start request queue processor
        this.processQueue();
    }

    /**
     * Rate limiting: Process requests respecting the 50 requests / 5 seconds limit
     */
    processQueue() {
        setInterval(() => {
            const now = Date.now();
            
            // Reset counter if 5 seconds have passed
            if (now - this.lastRequestTime >= this.requestWindow) {
                this.requestCount = 0;
                this.lastRequestTime = now;
            }
            
            // Process queued requests if under limit
            if (this.requestQueue.length > 0 && this.requestCount < this.maxRequests) {
                const request = this.requestQueue.shift();
                this.executeRequest(request);
                this.requestCount++;
            }
        }, 100); // Check every 100ms
    }

    /**
     * Add request to queue for rate-limited processing
     */
    queueRequest(url, callback, errorCallback) {
        this.requestQueue.push({
            url,
            callback,
            errorCallback
        });
    }

    /**
     * Execute the actual HTTP request using JSONP to bypass CORS
     */
    async executeRequest({ url, callback, errorCallback }) {
        try {
            // Use JSONP for Deezer API to bypass CORS
            const callbackName = 'deezerCallback_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            const jsonpUrl = url + (url.includes('?') ? '&' : '?') + 'output=jsonp&callback=' + callbackName;
            
            // Create a promise that resolves when JSONP callback is called
            const jsonpPromise = new Promise((resolve, reject) => {
                // Set up the callback function
                window[callbackName] = (data) => {
                    // Clean up
                    document.head.removeChild(script);
                    delete window[callbackName];
                    resolve(data);
                };
                
                // Create script element
                const script = document.createElement('script');
                script.src = jsonpUrl;
                script.onerror = () => {
                    // Clean up on error
                    document.head.removeChild(script);
                    delete window[callbackName];
                    reject(new Error('JSONP request failed'));
                };
                
                // Add script to head to trigger the request
                document.head.appendChild(script);
                
                // Set timeout
                setTimeout(() => {
                    if (window[callbackName]) {
                        document.head.removeChild(script);
                        delete window[callbackName];
                        reject(new Error('JSONP request timeout'));
                    }
                }, 10000); // 10 second timeout
            });
            
            const data = await jsonpPromise;
            callback(data);
        } catch (error) {
            console.error('Deezer API Error:', error);
            if (errorCallback) {
                errorCallback(error);
            }
        }
    }

    /**
     * Search for artists
     * @param {string} query - Search query
     * @param {number} limit - Number of results (default: 10)
     * @param {number} index - Starting index (default: 0)
     */
    searchArtists(query, limit = 10, index = 0) {
        return new Promise((resolve, reject) => {
            const url = `${this.baseURL}/search/artist/?q=${encodeURIComponent(query)}&limit=${limit}&index=${index}`;
            
            this.queueRequest(
                url,
                (data) => resolve(this.formatArtistResults(data)),
                (error) => reject(error)
            );
        });
    }

    /**
     * Search for tracks
     * @param {string} query - Search query
     * @param {number} limit - Number of results (default: 10)
     * @param {number} index - Starting index (default: 0)
     */
    searchTracks(query, limit = 10, index = 0) {
        return new Promise((resolve, reject) => {
            const url = `${this.baseURL}/search/track/?q=${encodeURIComponent(query)}&limit=${limit}&index=${index}`;
            
            this.queueRequest(
                url,
                (data) => resolve(this.formatTrackResults(data)),
                (error) => reject(error)
            );
        });
    }

    /**
     * Search for albums
     * @param {string} query - Search query
     * @param {number} limit - Number of results (default: 10)
     * @param {number} index - Starting index (default: 0)
     */
    searchAlbums(query, limit = 10, index = 0) {
        return new Promise((resolve, reject) => {
            const url = `${this.baseURL}/search/album/?q=${encodeURIComponent(query)}&limit=${limit}&index=${index}`;
            
            this.queueRequest(
                url,
                (data) => resolve(this.formatAlbumResults(data)),
                (error) => reject(error)
            );
        });
    }

    /**
     * Get artist details by ID
     * @param {number} artistId - Artist ID
     */
    getArtist(artistId) {
        return new Promise((resolve, reject) => {
            const url = `${this.baseURL}/artist/${artistId}`;
            
            this.queueRequest(
                url,
                (data) => resolve(this.formatArtistData(data)),
                (error) => reject(error)
            );
        });
    }

    /**
     * Get artist's top tracks
     * @param {number} artistId - Artist ID
     * @param {number} limit - Number of results (default: 10)
     */
    getArtistTopTracks(artistId, limit = 10) {
        return new Promise((resolve, reject) => {
            const url = `${this.baseURL}/artist/${artistId}/top?limit=${limit}`;
            
            this.queueRequest(
                url,
                (data) => resolve(this.formatTrackResults(data)),
                (error) => reject(error)
            );
        });
    }

    /**
     * Get album details by ID
     * @param {number} albumId - Album ID
     */
    getAlbum(albumId) {
        return new Promise((resolve, reject) => {
            const url = `${this.baseURL}/album/${albumId}`;
            
            this.queueRequest(
                url,
                (data) => resolve(this.formatAlbumData(data)),
                (error) => reject(error)
            );
        });
    }

    /**
     * Get album tracks
     * @param {number} albumId - Album ID
     */
    getAlbumTracks(albumId) {
        return new Promise((resolve, reject) => {
            const url = `${this.baseURL}/album/${albumId}/tracks`;
            
            this.queueRequest(
                url,
                (data) => resolve(this.formatTrackResults(data)),
                (error) => reject(error)
            );
        });
    }

    /**
     * Get track details by ID
     * @param {number} trackId - Track ID
     */
    getTrack(trackId) {
        return new Promise((resolve, reject) => {
            const url = `${this.baseURL}/track/${trackId}`;
            
            this.queueRequest(
                url,
                (data) => resolve(this.formatTrackData(data)),
                (error) => reject(error)
            );
        });
    }

    /**
     * Get chart tracks (popular tracks)
     * @param {number} limit - Number of results (default: 10)
     * @param {number} index - Starting index (default: 0)
     */
    getChartTracks(limit = 10, index = 0) {
        return new Promise((resolve, reject) => {
            const url = `${this.baseURL}/chart/0/tracks?limit=${limit}&index=${index}`;
            
            this.queueRequest(
                url,
                (data) => resolve(this.formatTrackResults(data)),
                (error) => reject(error)
            );
        });
    }

    /**
     * Format artist search results
     */
    formatArtistResults(data) {
        if (!data.data) return [];
        
        return data.data.map(artist => ({
            id: artist.id,
            name: artist.name,
            picture: artist.picture_medium || artist.picture,
            pictureSmall: artist.picture_small,
            pictureBig: artist.picture_big,
            nbAlbum: artist.nb_album,
            nbFan: artist.nb_fan,
            link: artist.link
        }));
    }

    /**
     * Format track search results
     */
    formatTrackResults(data) {
        if (!data.data) return [];
        
        return data.data.map(track => ({
            id: track.id,
            title: track.title,
            titleShort: track.title_short,
            artist: {
                id: track.artist.id,
                name: track.artist.name,
                picture: track.artist.picture_medium
            },
            album: {
                id: track.album.id,
                title: track.album.title,
                cover: track.album.cover_medium || track.album.cover,
                coverSmall: track.album.cover_small,
                coverBig: track.album.cover_big
            },
            duration: track.duration,
            durationFormatted: this.formatDuration(track.duration),
            preview: track.preview,
            link: track.link,
            explicit: track.explicit_lyrics
        }));
    }

    /**
     * Format album search results
     */
    formatAlbumResults(data) {
        if (!data.data) return [];
        
        return data.data.map(album => ({
            id: album.id,
            title: album.title,
            artist: {
                id: album.artist.id,
                name: album.artist.name,
                picture: album.artist.picture_medium
            },
            cover: album.cover_medium || album.cover,
            coverSmall: album.cover_small,
            coverBig: album.cover_big,
            releaseDate: album.release_date,
            nbTracks: album.nb_tracks,
            link: album.link
        }));
    }

    /**
     * Format single artist data
     */
    formatArtistData(artist) {
        return {
            id: artist.id,
            name: artist.name,
            picture: artist.picture_medium || artist.picture,
            pictureSmall: artist.picture_small,
            pictureBig: artist.picture_big,
            nbAlbum: artist.nb_album,
            nbFan: artist.nb_fan,
            link: artist.link
        };
    }

    /**
     * Format single album data
     */
    formatAlbumData(album) {
        return {
            id: album.id,
            title: album.title,
            artist: {
                id: album.artist.id,
                name: album.artist.name,
                picture: album.artist.picture_medium
            },
            cover: album.cover_medium || album.cover,
            coverSmall: album.cover_small,
            coverBig: album.cover_big,
            releaseDate: album.release_date,
            nbTracks: album.nb_tracks,
            duration: album.duration,
            durationFormatted: this.formatDuration(album.duration),
            genres: album.genres?.data || [],
            link: album.link,
            tracks: album.tracks?.data ? this.formatTrackResults({ data: album.tracks.data }) : []
        };
    }

    /**
     * Format single track data
     */
    formatTrackData(track) {
        return {
            id: track.id,
            title: track.title,
            titleShort: track.title_short,
            artist: {
                id: track.artist.id,
                name: track.artist.name,
                picture: track.artist.picture_medium
            },
            album: {
                id: track.album.id,
                title: track.album.title,
                cover: track.album.cover_medium || track.album.cover,
                coverSmall: track.album.cover_small,
                coverBig: track.album.cover_big
            },
            duration: track.duration,
            durationFormatted: this.formatDuration(track.duration),
            preview: track.preview,
            link: track.link,
            explicit: track.explicit_lyrics,
            bpm: track.bpm,
            gain: track.gain
        };
    }

    /**
     * Format duration from seconds to MM:SS
     */
    formatDuration(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    /**
     * Get popular/trending tracks for initial load
     */
    async getPopularTracks(limit = 20) {
        try {
            return await this.getChartTracks(limit);
        } catch (error) {
            console.error('Error fetching popular tracks:', error);
            return [];
        }
    }

    /**
     * Search everything (tracks, artists, albums)
     */
    async searchAll(query, limit = 10) {
        try {
            const [tracks, artists, albums] = await Promise.all([
                this.searchTracks(query, limit),
                this.searchArtists(query, Math.min(limit, 5)),
                this.searchAlbums(query, Math.min(limit, 5))
            ]);

            return {
                tracks,
                artists,
                albums,
                query
            };
        } catch (error) {
            console.error('Error in search all:', error);
            return {
                tracks: [],
                artists: [],
                albums: [],
                query,
                error: error.message
            };
        }
    }
}

// Export for use in other files
window.DeezerAPI = DeezerAPI;
