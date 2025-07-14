// store/index.js
import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { baseApi } from './api/baseApi';
import { authMiddleware } from './middleware/authMiddleware';
import { rateLimitMiddleware } from './middleware/rateLimitMiddleware';
import authSlice from './slices/authSlice';
import cacheSlice from './slices/cacheSlice';
import uiSlice from './slices/uiSlice';
import vendorSlice from './slices/vendorSlice';

export const store = configureStore({
	reducer: {
		// Client state
		auth: authSlice,
		ui: uiSlice,
		cache: cacheSlice,
		vendor: vendorSlice,
		// Single API slice
		[baseApi.reducerPath]: baseApi.reducer,
	},
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware({
			serializableCheck: {
				ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
			},
		}).concat(
			baseApi.middleware,
			authMiddleware.middleware,
			rateLimitMiddleware.middleware
		),
	devTools: import.meta.env.NODE_ENV !== 'production',
});

// Enable query refetching on focus/reconnect
setupListeners(store.dispatch);
