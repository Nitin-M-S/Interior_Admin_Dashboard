// store/middleware/rateLimitMiddleware.js
import { createListenerMiddleware } from '@reduxjs/toolkit';

export const rateLimitMiddleware = createListenerMiddleware();

// Rate limiting tracking
const rateLimitTracker = {
	requests: new Map(),
	windowSize: 60000, // 1 minute window
	maxRequests: 100, // Max requests per window

	// Track request
	trackRequest: function (endpoint) {
		const now = Date.now();
		const windowStart = now - this.windowSize;

		if (!this.requests.has(endpoint)) {
			this.requests.set(endpoint, []);
		}

		const requests = this.requests.get(endpoint);

		// Remove old requests outside the window
		const recentRequests = requests.filter(
			(timestamp) => timestamp > windowStart
		);
		this.requests.set(endpoint, recentRequests);

		// Add current request
		recentRequests.push(now);

		return recentRequests.length;
	},

	// Check if rate limited
	isRateLimited: function (endpoint) {
		const requestCount = this.trackRequest(endpoint);
		return requestCount > this.maxRequests;
	},

	// Get remaining requests
	getRemainingRequests: function (endpoint) {
		const requests = this.requests.get(endpoint) || [];
		return Math.max(0, this.maxRequests - requests.length);
	},

	// Reset rate limit for endpoint
	resetRateLimit: function (endpoint) {
		this.requests.delete(endpoint);
	},
};

// Rate limit middleware
rateLimitMiddleware.startListening({
	predicate: (action) => {
		// Listen to all RTK Query actions
		return action.type.endsWith('/pending');
	},
	effect: async (action, listenerApi) => {
		const { dispatch, getState } = listenerApi;

		// Extract endpoint from action
		const endpoint = action.meta?.arg?.endpointName || 'unknown';

		// Check rate limit
		if (rateLimitTracker.isRateLimited(endpoint)) {
			console.warn(`Rate limit exceeded for endpoint: ${endpoint}`);

			// Dispatch rate limit warning
			dispatch({
				type: 'ui/addNotification',
				payload: {
					type: 'warning',
					message: `Rate limit exceeded for ${endpoint}. Please slow down.`,
					duration: 5000,
				},
			});

			// Cancel the request by dispatching an abort action
			dispatch({
				type: `${action.type.replace('/pending', '/rejected')}`,
				payload: {
					status: 'RATE_LIMITED',
					error: 'Rate limit exceeded',
				},
				meta: action.meta,
			});

			return;
		}

		// Log rate limit info for debugging
		const remaining = rateLimitTracker.getRemainingRequests(endpoint);
		if (remaining < 10) {
			console.warn(
				`Rate limit warning: ${remaining} requests remaining for ${endpoint}`
			);
		}
	},
});

// Listen for rate limit responses from server
rateLimitMiddleware.startListening({
	predicate: (action) => {
		return action.type.endsWith('/rejected') && action.payload?.status === 429;
	},
	effect: async (action, listenerApi) => {
		const { dispatch } = listenerApi;

		console.error('Server returned 429 - Rate Limited');

		// Extract retry-after header if available
		const retryAfter = action.payload?.headers?.['retry-after'];
		const retryDelay = retryAfter ? parseInt(retryAfter) * 1000 : 30000; // Default 30 seconds

		// Dispatch notification
		dispatch({
			type: 'ui/addNotification',
			payload: {
				type: 'error',
				message: `Rate limited by server. Please wait ${
					retryDelay / 1000
				} seconds before trying again.`,
				duration: retryDelay,
			},
		});

		// Auto-retry after delay (optional)
		setTimeout(() => {
			console.log('Rate limit window expired, requests can resume');

			// Reset rate limit tracking for the endpoint
			const endpoint = action.meta?.arg?.endpointName;
			if (endpoint) {
				rateLimitTracker.resetRateLimit(endpoint);
			}
		}, retryDelay);
	},
});

// Periodic cleanup of old rate limit data
setInterval(() => {
	const now = Date.now();
	const windowStart = now - rateLimitTracker.windowSize;

	for (const [endpoint, requests] of rateLimitTracker.requests.entries()) {
		const recentRequests = requests.filter(
			(timestamp) => timestamp > windowStart
		);

		if (recentRequests.length === 0) {
			rateLimitTracker.requests.delete(endpoint);
		} else {
			rateLimitTracker.requests.set(endpoint, recentRequests);
		}
	}
}, 60000); // Cleanup every minute

// Export rate limit utilities
export const rateLimitUtils = {
	getRemainingRequests: (endpoint) =>
		rateLimitTracker.getRemainingRequests(endpoint),
	isRateLimited: (endpoint) => rateLimitTracker.isRateLimited(endpoint),
	resetRateLimit: (endpoint) => rateLimitTracker.resetRateLimit(endpoint),
};
