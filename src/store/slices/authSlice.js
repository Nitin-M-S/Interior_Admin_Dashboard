// store/slices/authSlice.js - ENHANCED SESSION MANAGEMENT
import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
	name: 'auth',
	initialState: {
		user: null,
		admin: null,
		vendor: null,
		isAuthenticated: false, // ✅ Don't initialize from localStorage here
		sessionChecked: false,
		loading: false,
		error: null,
		token: null, // ✅ Don't initialize from localStorage here
	},
	reducers: {
		loginStart: (state) => {
			console.log('🔐 AUTH SLICE: Login start', {
				timestamp: new Date().toISOString(),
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
					hasAdmin: !!action.payload.admin,
					hasToken: !!action.payload.token,
				},
			});

			state.user = action.payload.user;
			state.vendor = action.payload.vendor;
			state.admin = action.payload.admin || null;
			state.token = action.payload.token;
			state.isAuthenticated = true;
			state.sessionChecked = true;
			state.loading = false;
			state.error = null;

			// ✅ ENHANCED: Save to localStorage
			try {
				localStorage.setItem('token', action.payload.token);

				if (action.payload.admin) {
					localStorage.setItem('admin', JSON.stringify(action.payload.admin));
				}

				if (action.payload.user) {
					localStorage.setItem('user', JSON.stringify(action.payload.user));
				}

				if (action.payload.vendor) {
					localStorage.setItem('vendor', JSON.stringify(action.payload.vendor));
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

		setSessionChecked: (state, action) => {
			console.log('🔐 AUTH SLICE: Set session checked', {
				timestamp: new Date().toISOString(),
				value: action.payload,
				previousValue: state.sessionChecked,
			});

			state.sessionChecked = action.payload;
		},

		logout: (state) => {
			console.log('🔐 AUTH SLICE: Logout', {
				timestamp: new Date().toISOString(),
			});

			state.user = null;
			state.vendor = null;
			state.admin = null;
			state.token = null;
			state.isAuthenticated = false;
			state.sessionChecked = true;
			state.loading = false;
			state.error = null;

			// Clear localStorage
			try {
				localStorage.removeItem('token');
				localStorage.removeItem('user');
				localStorage.removeItem('vendor');
				localStorage.removeItem('admin');
				console.log('✅ AUTH SLICE: Logout completed, localStorage cleared');
			} catch (error) {
				console.error(
					'🚨 AUTH SLICE: Failed to clear localStorage during logout:',
					error
				);
			}
		},

		clearError: (state) => {
			state.error = null;
		},

		setVendor: (state, action) => {
			state.vendor = action.payload;
		},

		setAdmin: (state, action) => {
			state.admin = action.payload;

			// Save to localStorage
			try {
				if (action.payload) {
					localStorage.setItem('admin', JSON.stringify(action.payload));
				} else {
					localStorage.removeItem('admin');
				}
			} catch (error) {
				console.error(
					'🚨 AUTH SLICE: Failed to save admin to localStorage:',
					error
				);
			}
		},
	},
});

export const {
	loginStart,
	loginSuccess,
	loginFailure,
	setSessionChecked,
	logout,
	clearError,
	setVendor,
	setAdmin,
} = authSlice.actions;

export default authSlice.reducer;
