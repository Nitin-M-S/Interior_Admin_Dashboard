// store/slices/cacheSlice.js
import { createSlice } from '@reduxjs/toolkit';

const cacheSlice = createSlice({
	name: 'cache',
	initialState: {
		apiCache: {},
		imageCache: {},
		searchCache: {},
		userPreferences: {},

		offlineData: {
			categories: [],
			products: [],
			vendors: [],
			lastSyncAt: null,
		},
		stats: {
			totalCacheSize: 0,
			hitRate: 0,
			missRate: 0,
			totalRequests: 0,
			cacheHits: 0,
			cacheMisses: 0,
		},

		config: {
			maxSize: 50 * 1024 * 1024,
			defaultTTL: 300000,
			cleanupInterval: 600000,
			enabled: true,
		},
	},

	reducers: {
		// API Cache Management
		setCacheItem: (state, action) => {
			const { key, data, ttl } = action.payload;
			const expiresAt = Date.now() + (ttl || state.config.defaultTTL);

			state.apiCache[key] = {
				data,
				expiresAt,
				createdAt: Date.now(),
				accessCount: 0,
			};

			// Update cache size estimation
			state.stats.totalCacheSize += JSON.stringify(data).length;
		},

		getCacheItem: (state, action) => {
			const { key } = action.payload;
			const cacheItem = state.apiCache[key];

			state.stats.totalRequests++;

			if (cacheItem && cacheItem.expiresAt > Date.now()) {
				// Cache hit
				cacheItem.accessCount++;
				cacheItem.lastAccessed = Date.now();
				state.stats.cacheHits++;
				state.stats.hitRate =
					(state.stats.cacheHits / state.stats.totalRequests) * 100;
				return cacheItem.data;
			} else {
				// Cache miss
				state.stats.cacheMisses++;
				state.stats.missRate =
					(state.stats.cacheMisses / state.stats.totalRequests) * 100;
				if (cacheItem) {
					delete state.apiCache[key];
				}
				return null;
			}
		},

		invalidateCache: (state, action) => {
			const { pattern } = action.payload;

			if (pattern) {
				// Invalidate cache items matching pattern
				Object.keys(state.apiCache).forEach((key) => {
					if (key.includes(pattern)) {
						delete state.apiCache[key];
					}
				});
			} else {
				// Clear all cache
				state.apiCache = {};
				state.stats.totalCacheSize = 0;
			}
		},

		// Image Cache Management
		setImageCache: (state, action) => {
			const { publicId, url, transforms } = action.payload;
			const cacheKey = `${publicId}_${transforms}`;

			state.imageCache[cacheKey] = {
				url,
				cachedAt: Date.now(),
				accessCount: 0,
			};
		},

		getImageCache: (state, action) => {
			const { publicId, transforms } = action.payload;
			const cacheKey = `${publicId}_${transforms}`;
			const cacheItem = state.imageCache[cacheKey];

			if (cacheItem) {
				cacheItem.accessCount++;
				cacheItem.lastAccessed = Date.now();
				return cacheItem.url;
			}

			return null;
		},

		// Search Cache Management
		setSearchCache: (state, action) => {
			const { query, results, filters } = action.payload;
			const cacheKey = `${query}_${JSON.stringify(filters)}`;

			state.searchCache[cacheKey] = {
				results,
				cachedAt: Date.now(),
				expiresAt: Date.now() + 300000, // 5 minutes for search results
			};
		},

		getSearchCache: (state, action) => {
			const { query, filters } = action.payload;
			const cacheKey = `${query}_${JSON.stringify(filters)}`;
			const cacheItem = state.searchCache[cacheKey];

			if (cacheItem && cacheItem.expiresAt > Date.now()) {
				return cacheItem.results;
			} else {
				if (cacheItem) {
					delete state.searchCache[cacheKey];
				}
				return null;
			}
		},

		// User Preferences Cache
		setUserPreference: (state, action) => {
			const { key, value } = action.payload;
			state.userPreferences[key] = {
				value,
				updatedAt: Date.now(),
			};
		},

		getUserPreference: (state, action) => {
			const { key } = action.payload;
			const preference = state.userPreferences[key];
			return preference ? preference.value : null;
		},

		// Offline Data Management
		setOfflineData: (state, action) => {
			const { type, data } = action.payload;
			state.offlineData[type] = data;
			state.offlineData.lastSyncAt = Date.now();
		},

		getOfflineData: (state, action) => {
			const { type } = action.payload;
			return state.offlineData[type] || [];
		},

		// Cache Cleanup
		cleanupExpiredCache: (state) => {
			const now = Date.now();

			// Cleanup API cache
			Object.keys(state.apiCache).forEach((key) => {
				if (state.apiCache[key].expiresAt < now) {
					delete state.apiCache[key];
				}
			});

			// Cleanup search cache
			Object.keys(state.searchCache).forEach((key) => {
				if (state.searchCache[key].expiresAt < now) {
					delete state.searchCache[key];
				}
			});

			// Cleanup old image cache (older than 1 hour)
			Object.keys(state.imageCache).forEach((key) => {
				if (state.imageCache[key].cachedAt < now - 3600000) {
					delete state.imageCache[key];
				}
			});
		},

		// Cache Configuration
		updateCacheConfig: (state, action) => {
			state.config = { ...state.config, ...action.payload };
		},

		// Cache Statistics
		resetCacheStats: (state) => {
			state.stats = {
				totalCacheSize: 0,
				hitRate: 0,
				missRate: 0,
				totalRequests: 0,
				cacheHits: 0,
				cacheMisses: 0,
			};
		},

		// Clear all cache
		clearAllCache: (state) => {
			state.apiCache = {};
			state.imageCache = {};
			state.searchCache = {};
			state.userPreferences = {};
			state.offlineData = {
				categories: [],
				products: [],
				vendors: [],
				lastSyncAt: null,
			};
			state.stats.totalCacheSize = 0;
		},
	},
});

export const {
	setCacheItem,
	getCacheItem,
	invalidateCache,
	setImageCache,
	getImageCache,
	setSearchCache,
	getSearchCache,
	setUserPreference,
	getUserPreference,
	setOfflineData,
	getOfflineData,
	cleanupExpiredCache,
	updateCacheConfig,
	resetCacheStats,
	clearAllCache,
} = cacheSlice.actions;

export default cacheSlice.reducer;
