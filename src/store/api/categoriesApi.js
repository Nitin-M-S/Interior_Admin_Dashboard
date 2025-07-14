// store/api/categoriesApi.js
import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithRetry } from './baseApi';

export const categoriesApi = createApi({
	reducerPath: 'categoriesApi',
	baseQuery: baseQueryWithRetry,
	tagTypes: ['Category', 'VendorCategory', 'SelectedCategory'],
	endpoints: (builder) => ({
		// Get all categories
		getAllCategories: builder.query({
			query: (type = null) => `/categories${type ? `?type=${type}` : ''}`,
			providesTags: ['Category'],
		}),

		// Get category by ID
		getCategoryById: builder.query({
			query: (id) => `/categories/${id}`,
			providesTags: (result, error, id) => [{ type: 'Category', id }],
		}),

		// Get category stats
		getCategoryStats: builder.query({
			query: () => '/categories/stats',
			providesTags: ['Category'],
		}),

		// Get vendor available categories
		getVendorAvailableCategories: builder.query({
			query: () => '/categories/vendor/available',
			providesTags: ['VendorCategory'],
		}),

		// Get vendor selected categories
		getVendorSelectedCategories: builder.query({
			query: () => '/categories/vendor/selected',
			providesTags: ['SelectedCategory'],
		}),

		updateVendorSelectedCategories: builder.mutation({
			query: (payload) => ({
				url: '/categories/vendor/selected',
				method: 'PUT',
				body: payload,
			}),
			invalidatesTags: [
				'SelectedCategory',
				'VendorCategory',
				'VendorDashboard',
				'VendorProfile',
			],
		}),

		createVendorCategory: builder.mutation({
			query: ({ categoryData, image }) => {
				const formData = new FormData();

				formData.append('title', categoryData.title);
				formData.append('description', categoryData.description);
				formData.append('type', categoryData.type);
				formData.append('isActive', categoryData.isActive);
				if (categoryData.metadata) {
					formData.append('metadata', JSON.stringify(categoryData.metadata));
				}
				if (image) {
					formData.append('image', image);
				}

				return {
					url: '/categories/vendor/create',
					method: 'POST',
					body: formData,
				};
			},
			invalidatesTags: ['VendorCategory', 'Category', 'VendorDashboard'],
		}),

		// Update vendor category
		updateVendorCategory: builder.mutation({
			query: ({ categoryId, categoryData, image }) => {
				const formData = new FormData();

				formData.append('title', categoryData.title);
				formData.append('description', categoryData.description);
				formData.append('type', categoryData.type);
				formData.append('isActive', categoryData.isActive);

				if (categoryData.metadata) {
					formData.append('metadata', JSON.stringify(categoryData.metadata));
				}

				if (image) {
					formData.append('image', image);
				}

				return {
					url: `/categories/vendor/${categoryId}`,
					method: 'PUT',
					body: formData,
				};
			},
			invalidatesTags: ['VendorCategory', 'Category', 'VendorDashboard'],
		}),

		// Delete vendor category
		deleteVendorCategory: builder.mutation({
			query: (categoryId) => ({
				url: `/categories/vendor/${categoryId}`,
				method: 'DELETE',
			}),
			invalidatesTags: ['VendorCategory', 'Category', 'VendorDashboard'],
		}),

		// Get parent categories for dropdown
		getParentCategories: builder.query({
			query: () => '/categories/util/dropdown?parentOnly=true',
			providesTags: ['Category'],
		}),

		// Enhanced categories with stats (backward compatibility)
		getMyCategoriesWithStats: builder.query({
			query: () => '/categories/vendor/available',
			transformResponse: (response) => {
				if (response.success && response.data) {
					const categoriesWithStats = response.data.map((category) => ({
						...category,
						productCount: category.products?.length || 0,
						isActive: category.isActive !== false,
						createdDate: category.createdAt
							? new Date(category.createdAt).toLocaleDateString()
							: 'N/A',
					}));

					return {
						...response,
						data: categoriesWithStats,
						stats: {
							total: categoriesWithStats.length,
							platform: categoriesWithStats.filter(
								(cat) => cat.source === 'platform'
							).length,
							vendor: categoriesWithStats.filter(
								(cat) => cat.source === 'vendor'
							).length,
							active: categoriesWithStats.filter((cat) => cat.isActive).length,
							inactive: categoriesWithStats.filter((cat) => !cat.isActive)
								.length,
						},
					};
				}
				return response;
			},
			providesTags: ['VendorCategory'],
		}),
	}),
});

export const {
	useGetAllCategoriesQuery,
	useGetCategoryByIdQuery,
	useGetCategoryStatsQuery,
	useGetVendorAvailableCategoriesQuery,
	useGetVendorSelectedCategoriesQuery,
	useUpdateVendorSelectedCategoriesMutation,
	useCreateVendorCategoryMutation,
	useUpdateVendorCategoryMutation,
	useDeleteVendorCategoryMutation,
	useGetParentCategoriesQuery,
	useGetMyCategoriesWithStatsQuery,
} = categoriesApi;
