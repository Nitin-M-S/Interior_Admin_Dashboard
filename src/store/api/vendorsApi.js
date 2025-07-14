// store/api/vendorsApi.js
import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithRetry, processVendorsWithImages } from './baseApi';

export const vendorsApi = createApi({
	reducerPath: 'vendorsApi',
	baseQuery: baseQueryWithRetry,
	tagTypes: ['Vendor', 'VendorProfile', 'VendorDashboard', 'VendorAnalytics'],
	endpoints: (builder) => ({
		// Get all vendors with filtering
		getAllVendors: builder.query({
			query: (filters = {}) => {
				const queryParams = new URLSearchParams();
				Object.entries(filters).forEach(([key, value]) => {
					if (value !== null && value !== undefined && value !== '') {
						queryParams.append(key, value);
					}
				});
				return `/vendors${
					queryParams.toString() ? '?' + queryParams.toString() : ''
				}`;
			},
			transformResponse: (response) => {
				if (response.data?.vendors) {
					response.data.vendors = processVendorsWithImages(
						response.data.vendors
					);
				}
				return response;
			},
			providesTags: ['Vendor'],
		}),

		// Get single vendor by ID
		getVendorById: builder.query({
			query: (id) => `/vendors/${id}`,
			transformResponse: (response) => {
				if (response.data?.vendor) {
					const processedVendors = processVendorsWithImages([
						response.data.vendor,
					]);
					response.data.vendor = processedVendors[0];
				}
				return response;
			},
			providesTags: (result, error, id) => [{ type: 'Vendor', id }],
		}),

		// Get current vendor's profile
		getVendorProfile: builder.query({
			query: () => '/vendors/profile',
			transformResponse: (response) => {
				if (response.data?.vendor) {
					const processedVendors = processVendorsWithImages([
						response.data.vendor,
					]);
					response.data.vendor = processedVendors[0];
				}
				return response;
			},
			providesTags: ['VendorProfile'],
		}),

		// Update vendor profile
		updateVendorProfile: builder.mutation({
			query: ({ profileData, images = {} }) => {
				const formData = new FormData();

				// Add profile data
				Object.entries(profileData).forEach(([key, value]) => {
					if (value !== null && value !== undefined) {
						formData.append(key, value);
					}
				});

				// Add images
				if (images.profileImage)
					formData.append('profileImage', images.profileImage);
				if (images.coverImage) formData.append('coverImage', images.coverImage);
				if (images.portfolio?.length > 0) {
					Array.from(images.portfolio).forEach((img) => {
						formData.append('portfolio', img);
					});
				}

				return {
					url: '/vendors/profile',
					method: 'PUT',
					body: formData,
				};
			},
			invalidatesTags: ['VendorProfile', 'Vendor'],
		}),

		// Get vendor dashboard stats
		getVendorDashboard: builder.query({
			query: (period = 'month') => `/vendors/dashboard?period=${period}`,
			providesTags: ['VendorDashboard'],
		}),

		// Get vendor analytics
		getVendorAnalytics: builder.query({
			query: (period = 'month') => `/vendors/performance?period=${period}`,
			providesTags: ['VendorAnalytics'],
		}),

		// Search vendors
		searchVendors: builder.query({
			query: (searchParams) => {
				const queryParams = new URLSearchParams();
				Object.entries(searchParams).forEach(([key, value]) => {
					if (value !== null && value !== undefined && value !== '') {
						queryParams.append(key, value);
					}
				});
				return `/vendors?${queryParams.toString()}`;
			},
			transformResponse: (response) => {
				if (response.data?.vendors) {
					response.data.vendors = processVendorsWithImages(
						response.data.vendors
					);
				}
				return response;
			},
			providesTags: ['Vendor'],
		}),

		// Get recent activities
		getRecentActivities: builder.query({
			query: (limit = 20) => `/vendors/recent-activities?limit=${limit}`,
			providesTags: ['VendorDashboard'],
		}),

		// Get performance metrics
		getPerformanceMetrics: builder.query({
			query: (period = 'month') => `/vendors/performance?period=${period}`,
			providesTags: ['VendorAnalytics'],
		}),

		// Validate vendor session
		validateVendorSession: builder.query({
			query: () => '/vendors/validate-session',
			providesTags: ['VendorProfile'],
		}),

		// Get vendor plan
		getVendorPlan: builder.query({
			query: () => '/vendors/plan',
			providesTags: ['VendorProfile'],
		}),
		getAnalyticsData: builder.query({
			query: (period = 'month') => `/vendors/performance?period=${period}`,
			providesTags: ['VendorAnalytics'],
		}),
		getCategoryBreakdown: builder.query({
			query: () => '/categories/breakdown',
			providesTags: ['VendorCategories'],
		}),
	}),
});

export const {
	useGetAllVendorsQuery,
	useGetVendorByIdQuery,
	useGetVendorProfileQuery,
	useUpdateVendorProfileMutation,
	useGetVendorDashboardQuery,
	useGetVendorAnalyticsQuery,
	useSearchVendorsQuery,
	useGetRecentActivitiesQuery,
	useGetPerformanceMetricsQuery,
	useValidateVendorSessionQuery,
	useGetVendorPlanQuery,
	useGetAnalyticsDataQuery,
	useGetCategoryBreakdownQuery,
} = vendorsApi;
