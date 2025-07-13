// store/middleware/authMiddleware.js
import {
	createListenerMiddleware,
	isRejectedWithValue,
} from '@reduxjs/toolkit';
import { logout } from '../slices/authSlice';

export const authMiddleware = createListenerMiddleware();

// Handle authentication errors across all RTK Query endpoints
authMiddleware.startListening({
	matcher: isRejectedWithValue,
	effect: async (action, listenerApi) => {
		const { dispatch } = listenerApi;

		// Check if the error is authentication related
		if (
			action.payload?.status === 401 ||
			action.payload?.status === 'UNAUTHENTICATED'
		) {
			console.warn('Authentication error detected, logging out user');

			// Clear authentication state
			dispatch(logout());

			// Clear all tokens and user data
			localStorage.removeItem('token');
			localStorage.removeItem('user');
			localStorage.removeItem('vendorData');

			// Redirect to login if not already there
			if (!window.location.pathname.includes('/login')) {
				window.location.href = '/login';
			}
		}

		// Handle token expiration
		if (action.payload?.data?.message?.includes('Token expired')) {
			console.warn('Token expired, refreshing authentication');

			// Attempt to refresh token if refresh logic exists
			// For now, just logout
			dispatch(logout());
		}

		// Handle insufficient permissions
		if (action.payload?.status === 403) {
			console.warn('Insufficient permissions for action:', action.type);

			// Could dispatch a notification or handle permission errors
			// For now, just log the error
		}
	},
});

// Token refresh middleware (if implementing refresh tokens)
authMiddleware.startListening({
	actionCreator: logout,
	effect: async (action, listenerApi) => {
		const { dispatch } = listenerApi;

		// Cleanup on logout
		console.log('User logged out, cleaning up auth state');

		// Clear all cached data
		dispatch({ type: 'cache/clearAllCache' });

		// Clear vendor-specific state
		dispatch({ type: 'vendor/resetVendorState' });

		// Clear UI notifications
		dispatch({ type: 'ui/clearNotifications' });
	},
});
