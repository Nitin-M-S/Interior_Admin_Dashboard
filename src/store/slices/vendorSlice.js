// store/slices/vendorSlice.js
import { createSlice } from '@reduxjs/toolkit';

const vendorSlice = createSlice({
	name: 'vendor',
	initialState: {
		// Current vendor data
		currentVendor: null,

		// Vendor-specific preferences
		preferences: {
			sidebarCollapsed: false,
			defaultProductView: 'grid', // 'grid' or 'list'
			dashboardRefreshInterval: 300000, // 5 minutes
			autoSaveDrafts: true,
			notificationPreferences: {
				newMessages: true,
				newReviews: true,
				orderUpdates: true,
				systemUpdates: false,
			},
		},

		// Vendor dashboard customization
		dashboardLayout: {
			widgets: [
				{ id: 'stats', position: 1, visible: true },
				{ id: 'recentProducts', position: 2, visible: true },
				{ id: 'recentMessages', position: 3, visible: true },
				{ id: 'recentReviews', position: 4, visible: true },
				{ id: 'analytics', position: 5, visible: false },
			],
			theme: 'light', // 'light' or 'dark'
			compactMode: false,
		},

		// Vendor business metrics cache
		businessMetrics: {
			totalProducts: 0,
			activeProducts: 0,
			totalViews: 0,
			totalMessages: 0,
			unreadMessages: 0,
			averageRating: 0,
			totalReviews: 0,
			monthlyEarnings: 0,
			lastUpdated: null,
		},

		// Vendor profile completion tracking
		profileCompletion: {
			basicInfo: false,
			businessDetails: false,
			portfolio: false,
			bankDetails: false,
			verification: false,
			percentage: 0,
		},

		// Quick actions state
		quickActions: {
			recentlyViewed: [],
			drafts: [],
			favorites: [],
			recentSearches: [],
		},

		// Vendor-specific error states
		errors: {
			profile: null,
			products: null,
			messages: null,
			reviews: null,
		},

		// Loading states
		loading: {
			profile: false,
			metrics: false,
			preferences: false,
		},
	},

	reducers: {
		// Vendor profile actions
		setCurrentVendor: (state, action) => {
			state.currentVendor = action.payload;
			// Calculate profile completion when vendor is set
			if (action.payload) {
				state.profileCompletion = calculateProfileCompletion(action.payload);
			}
		},

		updateVendorProfile: (state, action) => {
			if (state.currentVendor) {
				state.currentVendor = { ...state.currentVendor, ...action.payload };
				state.profileCompletion = calculateProfileCompletion(
					state.currentVendor
				);
			}
		},

		// Preferences actions
		updatePreferences: (state, action) => {
			state.preferences = { ...state.preferences, ...action.payload };
		},

		toggleSidebarCollapsed: (state) => {
			state.preferences.sidebarCollapsed = !state.preferences.sidebarCollapsed;
		},

		updateNotificationPreferences: (state, action) => {
			state.preferences.notificationPreferences = {
				...state.preferences.notificationPreferences,
				...action.payload,
			};
		},

		// Dashboard layout actions
		updateDashboardLayout: (state, action) => {
			state.dashboardLayout = { ...state.dashboardLayout, ...action.payload };
		},

		reorderDashboardWidgets: (state, action) => {
			state.dashboardLayout.widgets = action.payload;
		},

		toggleWidgetVisibility: (state, action) => {
			const { widgetId, visible } = action.payload;
			const widget = state.dashboardLayout.widgets.find(
				(w) => w.id === widgetId
			);
			if (widget) {
				widget.visible = visible;
			}
		},

		// Business metrics actions
		updateBusinessMetrics: (state, action) => {
			state.businessMetrics = {
				...state.businessMetrics,
				...action.payload,
				lastUpdated: new Date().toISOString(),
			};
		},

		incrementUnreadMessages: (state, action) => {
			state.businessMetrics.unreadMessages += action.payload || 1;
		},

		decrementUnreadMessages: (state, action) => {
			state.businessMetrics.unreadMessages = Math.max(
				0,
				state.businessMetrics.unreadMessages - (action.payload || 1)
			);
		},

		// Quick actions
		addToRecentlyViewed: (state, action) => {
			const { type, item } = action.payload;
			const recentList = state.quickActions.recentlyViewed.filter(
				(r) => !(r.type === type && r.id === item.id)
			);
			state.quickActions.recentlyViewed = [
				{ type, ...item, viewedAt: new Date().toISOString() },
				...recentList,
			].slice(0, 10); // Keep only last 10 items
		},

		addToDrafts: (state, action) => {
			const draft = action.payload;
			const existingIndex = state.quickActions.drafts.findIndex(
				(d) => d.id === draft.id
			);
			if (existingIndex !== -1) {
				state.quickActions.drafts[existingIndex] = draft;
			} else {
				state.quickActions.drafts.push(draft);
			}
		},

		removeDraft: (state, action) => {
			state.quickActions.drafts = state.quickActions.drafts.filter(
				(d) => d.id !== action.payload
			);
		},

		addToFavorites: (state, action) => {
			const { type, item } = action.payload;
			const exists = state.quickActions.favorites.some(
				(f) => f.type === type && f.id === item.id
			);
			if (!exists) {
				state.quickActions.favorites.push({
					type,
					...item,
					favoritedAt: new Date().toISOString(),
				});
			}
		},

		removeFromFavorites: (state, action) => {
			const { type, id } = action.payload;
			state.quickActions.favorites = state.quickActions.favorites.filter(
				(f) => !(f.type === type && f.id === id)
			);
		},

		addToRecentSearches: (state, action) => {
			const search = action.payload;
			const recentSearches = state.quickActions.recentSearches.filter(
				(s) => s.query !== search.query
			);
			state.quickActions.recentSearches = [
				{ ...search, searchedAt: new Date().toISOString() },
				...recentSearches,
			].slice(0, 5); // Keep only last 5 searches
		},

		// Error handling
		setVendorError: (state, action) => {
			const { type, error } = action.payload;
			state.errors[type] = error;
		},

		clearVendorError: (state, action) => {
			state.errors[action.payload] = null;
		},

		clearAllVendorErrors: (state) => {
			Object.keys(state.errors).forEach((key) => {
				state.errors[key] = null;
			});
		},

		// Loading states
		setVendorLoading: (state, action) => {
			const { type, loading } = action.payload;
			state.loading[type] = loading;
		},

		// Reset vendor state
		resetVendorState: (state) => {
			return {
				...state,
				currentVendor: null,
				businessMetrics: {
					totalProducts: 0,
					activeProducts: 0,
					totalViews: 0,
					totalMessages: 0,
					unreadMessages: 0,
					averageRating: 0,
					totalReviews: 0,
					monthlyEarnings: 0,
					lastUpdated: null,
				},
				profileCompletion: {
					basicInfo: false,
					businessDetails: false,
					portfolio: false,
					bankDetails: false,
					verification: false,
					percentage: 0,
				},
				quickActions: {
					recentlyViewed: [],
					drafts: [],
					favorites: [],
					recentSearches: [],
				},
				errors: {
					profile: null,
					products: null,
					messages: null,
					reviews: null,
				},
				loading: {
					profile: false,
					metrics: false,
					preferences: false,
				},
			};
		},
	},
});

// Helper function to calculate profile completion
const calculateProfileCompletion = (vendor) => {
	if (!vendor)
		return {
			basicInfo: false,
			businessDetails: false,
			portfolio: false,
			bankDetails: false,
			verification: false,
			percentage: 0,
		};

	const completion = {
		basicInfo: !!(vendor.name && vendor.email && vendor.phone),
		businessDetails: !!(
			vendor.about &&
			vendor.professionType &&
			vendor.location?.city
		),
		portfolio: !!(vendor.images?.portfolio?.length > 0),
		bankDetails: false, // This would need to be checked against a separate bank details API
		verification: !!vendor.isVerified,
	};

	const completedSections = Object.values(completion).filter(Boolean).length;
	const percentage = Math.round(
		(completedSections / Object.keys(completion).length) * 100
	);

	return { ...completion, percentage };
};

export const {
	setCurrentVendor,
	updateVendorProfile,
	updatePreferences,
	toggleSidebarCollapsed,
	updateNotificationPreferences,
	updateDashboardLayout,
	reorderDashboardWidgets,
	toggleWidgetVisibility,
	updateBusinessMetrics,
	incrementUnreadMessages,
	decrementUnreadMessages,
	addToRecentlyViewed,
	addToDrafts,
	removeDraft,
	addToFavorites,
	removeFromFavorites,
	addToRecentSearches,
	setVendorError,
	clearVendorError,
	clearAllVendorErrors,
	setVendorLoading,
	resetVendorState,
} = vendorSlice.actions;

export default vendorSlice.reducer;
