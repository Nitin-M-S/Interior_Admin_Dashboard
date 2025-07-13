// store/index.js
import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { authApi } from './api/authApi';
import { categoriesApi } from './api/categoriesApi';
import { messagesApi } from './api/messagesApi';
import { productsApi } from './api/productsApi';
import { reviewsApi } from './api/reviewsApi';
import { vendorsApi } from './api/vendorsApi';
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

		// API slices
		authApi: authApi.reducer,
		vendorsApi: vendorsApi.reducer,
		categoriesApi: categoriesApi.reducer,
		productsApi: productsApi.reducer,
		messagesApi: messagesApi.reducer,
		reviewsApi: reviewsApi.reducer,
	},
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware({
			serializableCheck: {
				ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
			},
		}).concat(
			authApi.middleware,
			vendorsApi.middleware,
			categoriesApi.middleware,
			productsApi.middleware,
			messagesApi.middleware,
			reviewsApi.middleware,
			authMiddleware.middleware,
			rateLimitMiddleware.middleware
		),
	devTools: import.meta.env.NODE_ENV !== 'production',
});

// Enable query refetching on focus/reconnect
setupListeners(store.dispatch);

// Types RootState and AppDispatch should be declared in a TypeScript (.ts or .d.ts) file if needed.
