// store/slices/authSlice.js

import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
	name: 'auth',
	initialState: {
		user: null,
		vendor: null,
		token: localStorage.getItem('token'),
		isAuthenticated: !!localStorage.getItem('token'),
		sessionChecked: false,
		loading: false,
		error: null,
	},
	reducers: {
		// ✅ Login flow actions
		loginStart: (state) => {
			console.log('🔐 AUTH SLICE: Login start', {
				timestamp: new Date().toISOString(),
				previousState: {
					isAuthenticated: state.isAuthenticated,
					sessionChecked: state.sessionChecked,
					hasToken: !!state.token,
				},
			});

			state.loading = true;
			state.error = null;
		},

		loginSuccess: (state, action) => {
			console.log('🔐 AUTH SLICE: Login success', {
				timestamp: new Date().toISOString(),
				payload: {
					hasUser: !!action.payload.user,
					hasVendor: !!action.payload.vendor,
					hasToken: !!action.payload.token,
					tokenLength: action.payload.token?.length || 0,
					userEmail: action.payload.user?.email,
				},
			});

			state.user = action.payload.user;
			state.vendor = action.payload.vendor;
			state.token = action.payload.token;
			state.isAuthenticated = true;
			state.sessionChecked = true;
			state.loading = false;
			state.error = null;

			// Store in localStorage
			try {
				localStorage.setItem('token', action.payload.token);
				if (action.payload.user) {
					localStorage.setItem('user', JSON.stringify(action.payload.user));
				}
				console.log('✅ AUTH SLICE: Data stored in localStorage');
			} catch (error) {
				console.error('🚨 AUTH SLICE: Failed to store in localStorage:', error);
			}
		},

		loginFailure: (state, action) => {
			console.log('🔐 AUTH SLICE: Login failure', {
				timestamp: new Date().toISOString(),
				error: action.payload,
			});

			state.loading = false;
			state.error = action.payload;
			state.isAuthenticated = false;
			state.sessionChecked = true;
		},

		sessionValidationStart: (state) => {
			console.log('🔐 AUTH SLICE: Session validation start', {
				timestamp: new Date().toISOString(),
				currentState: {
					isAuthenticated: state.isAuthenticated,
					sessionChecked: state.sessionChecked,
					hasToken: !!state.token,
				},
			});

			state.loading = true;
			state.error = null;
		},

		sessionValidationSuccess: (state, action) => {
			console.log('🔐 AUTH SLICE: Session validation success', {
				timestamp: new Date().toISOString(),
				payload: {
					hasUser: !!action.payload.user,
					hasVendor: !!action.payload.vendor,
					userEmail: action.payload.user?.email,
				},
			});

			state.user = action.payload.user;
			state.vendor = action.payload.vendor;
			state.isAuthenticated = true;
			state.sessionChecked = true;
			state.loading = false;
			state.error = null;
		},

		sessionValidationFailure: (state) => {
			console.log('🔐 AUTH SLICE: Session validation failure', {
				timestamp: new Date().toISOString(),
				previousState: {
					isAuthenticated: state.isAuthenticated,
					sessionChecked: state.sessionChecked,
					hasToken: !!state.token,
					hasUser: !!state.user,
				},
			});

			state.user = null;
			state.vendor = null;
			state.token = null;
			state.isAuthenticated = false;
			state.sessionChecked = true;
			state.loading = false;
			state.error = null;

			// Clear localStorage
			try {
				localStorage.removeItem('token');
				localStorage.removeItem('user');
				localStorage.removeItem('vendorData');
				console.log('✅ AUTH SLICE: localStorage cleared');
			} catch (error) {
				console.error('🚨 AUTH SLICE: Failed to clear localStorage:', error);
			}
		},

		setSessionChecked: (state, action) => {
			console.log('🔐 AUTH SLICE: Set session checked', {
				timestamp: new Date().toISOString(),
				value: action.payload,
				previousValue: state.sessionChecked,
				currentState: {
					isAuthenticated: state.isAuthenticated,
					hasToken: !!state.token,
				},
			});

			state.sessionChecked = action.payload;
		},

		logout: (state) => {
			console.log('🔐 AUTH SLICE: Logout', {
				timestamp: new Date().toISOString(),
				previousState: {
					isAuthenticated: state.isAuthenticated,
					hasUser: !!state.user,
					hasToken: !!state.token,
				},
			});

			state.user = null;
			state.vendor = null;
			state.token = null;
			state.isAuthenticated = false;
			state.sessionChecked = true;
			state.loading = false;
			state.error = null;

			// Clear localStorage
			try {
				localStorage.removeItem('token');
				localStorage.removeItem('user');
				localStorage.removeItem('vendorData');
				console.log('✅ AUTH SLICE: Logout completed, localStorage cleared');
			} catch (error) {
				console.error(
					'🚨 AUTH SLICE: Failed to clear localStorage during logout:',
					error
				);
			}
		},

		clearError: (state) => {
			console.log('🔐 AUTH SLICE: Clear error', {
				timestamp: new Date().toISOString(),
				previousError: state.error,
			});

			state.error = null;
		},

		setVendor: (state, action) => {
			console.log('🔐 AUTH SLICE: Set vendor', {
				timestamp: new Date().toISOString(),
				hasVendor: !!action.payload,
				vendorName: action.payload?.name,
			});

			state.vendor = action.payload;
		},
	},
});

export const {
	loginStart,
	loginSuccess,
	loginFailure,
	sessionValidationStart,
	sessionValidationSuccess,
	sessionValidationFailure,
	setSessionChecked,
	logout,
	clearError,
	setVendor,
} = authSlice.actions;

export default authSlice.reducer;
