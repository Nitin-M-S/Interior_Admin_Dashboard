// store/slices/uiSlice.js
import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
	name: 'ui',
	initialState: {
		sidebarOpen: false,
		notifications: [],
		loading: false,
		error: null,
	},
	reducers: {
		toggleSidebar: (state) => {
			state.sidebarOpen = !state.sidebarOpen;
		},
		setSidebarOpen: (state, action) => {
			state.sidebarOpen = action.payload;
		},
		addNotification: (state, action) => {
			const id = Date.now();
			const notification = { ...action.payload, id };
			state.notifications.push(notification);
		},
		removeNotification: (state, action) => {
			state.notifications = state.notifications.filter(
				(n) => n.id !== action.payload
			);
		},
		clearNotifications: (state) => {
			state.notifications = [];
		},
		setLoading: (state, action) => {
			state.loading = action.payload;
		},
		setError: (state, action) => {
			state.error = action.payload;
		},
		clearError: (state) => {
			state.error = null;
		},
	},
});

export const {
	toggleSidebar,
	setSidebarOpen,
	addNotification,
	removeNotification,
	clearNotifications,
	setLoading,
	setError,
	clearError,
} = uiSlice.actions;

export default uiSlice.reducer;
