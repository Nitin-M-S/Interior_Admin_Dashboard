// store/api/productsApi.js
import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithRetry, processProductsWithImages } from './baseApi';

export const productsApi = createApi({
	reducerPath: 'productsApi',
	baseQuery: baseQueryWithRetry,
	tagTypes: ['Product', 'MyProduct', 'TopProduct', 'ProductAnalytics'],
	endpoints: (builder) => ({
		// Get vendor's products
		getMyProducts: builder.query({
			query: (filters = {}) => {
				const queryParams = new URLSearchParams();
				Object.entries(filters).forEach(([key, value]) => {
					if (value !== null && value !== undefined && value !== '') {
						queryParams.append(key, value);
					}
				});
				return `/products/vendor/my-products?${queryParams.toString()}`;
			},
			transformResponse: (response) => {
				if (response.data?.products) {
					response.data.products = processProductsWithImages(
						response.data.products
					);
				}
				return response;
			},
			providesTags: ['MyProduct'],
		}),

		// Get vendor's top products
		getMyTopProducts: builder.query({
			query: ({ metric = 'views', limit = 10 }) =>
				`/products/vendor/top-products?metric=${metric}&limit=${limit}`,
			transformResponse: (response) => {
				if (response.data?.products) {
					response.data.products = processProductsWithImages(
						response.data.products
					);
				}
				return response;
			},
			providesTags: ['TopProduct'],
		}),

		// Get all products (public)
		getAllProducts: builder.query({
			query: (filters = {}) => {
				const queryParams = new URLSearchParams();
				Object.entries(filters).forEach(([key, value]) => {
					if (value !== null && value !== undefined && value !== '') {
						queryParams.append(key, value);
					}
				});
				return `/products${
					queryParams.toString() ? '?' + queryParams.toString() : ''
				}`;
			},
			transformResponse: (response) => {
				if (response.data?.products) {
					response.data.products = processProductsWithImages(
						response.data.products
					);
				}
				return response;
			},
			providesTags: ['Product'],
		}),

		// Get single product
		getProductById: builder.query({
			query: (id) => `/products/${id}`,
			transformResponse: (response) => {
				if (response.data?.product) {
					const processedProducts = processProductsWithImages([
						response.data.product,
					]);
					response.data.product = processedProducts[0];
				}
				return response;
			},
			providesTags: (result, error, id) => [{ type: 'Product', id }],
		}),

		// Create product
		createProduct: builder.mutation({
			query: ({ productData, images = {} }) => {
				const formData = new FormData();

				// Add product data
				Object.entries(productData).forEach(([key, value]) => {
					if (value !== null && value !== undefined) {
						formData.append(key, value);
					}
				});

				// Add images
				if (images.thumbnail) formData.append('thumbnail', images.thumbnail);
				if (images.gallery?.length > 0) {
					Array.from(images.gallery).forEach((img) => {
						formData.append('gallery', img);
					});
				}

				return {
					url: '/products',
					method: 'POST',
					body: formData,
				};
			},
			invalidatesTags: ['MyProduct', 'Product'],
		}),

		// Update product
		updateProduct: builder.mutation({
			query: ({ productId, productData, images = {} }) => {
				const formData = new FormData();

				// Add product data
				Object.entries(productData).forEach(([key, value]) => {
					if (value !== null && value !== undefined) {
						formData.append(key, value);
					}
				});

				// Add new images
				if (images.thumbnail) formData.append('thumbnail', images.thumbnail);
				if (images.gallery?.length > 0) {
					Array.from(images.gallery).forEach((img) => {
						formData.append('gallery', img);
					});
				}

				// Add images to remove
				if (images.removeImages?.length > 0) {
					formData.append('removeImages', JSON.stringify(images.removeImages));
				}

				return {
					url: `/products/${productId}`,
					method: 'PUT',
					body: formData,
				};
			},
			invalidatesTags: ['MyProduct', 'Product'],
		}),

		// Toggle product status
		toggleProductStatus: builder.mutation({
			query: ({ productId, isActive }) => ({
				url: `/products/${productId}/toggle-status`,
				method: 'PATCH',
				body: { isActive },
			}),
			invalidatesTags: ['MyProduct', 'Product'],
		}),

		// Delete product
		deleteProduct: builder.mutation({
			query: (productId) => ({
				url: `/products/${productId}`,
				method: 'DELETE',
			}),
			invalidatesTags: ['MyProduct', 'Product'],
		}),

		// Get product analytics
		getProductAnalytics: builder.query({
			query: ({ productId, period = 'month' }) =>
				`/products/${productId}/analytics?period=${period}`,
			providesTags: ['ProductAnalytics'],
		}),

		// Bulk update products
		bulkUpdateProducts: builder.mutation({
			query: ({ productIds, updateData }) => ({
				url: '/products/bulk-update',
				method: 'PUT',
				body: { productIds, updateData },
			}),
			invalidatesTags: ['MyProduct', 'Product'],
		}),

		// Get vendor dashboard stats
		getVendorDashboardStats: builder.query({
			query: () => '/products/vendor/dashboard-stats',
			providesTags: ['ProductAnalytics'],
		}),
	}),
});

export const {
	useGetMyProductsQuery,
	useGetMyTopProductsQuery,
	useGetAllProductsQuery,
	useGetProductByIdQuery,
	useCreateProductMutation,
	useUpdateProductMutation,
	useToggleProductStatusMutation,
	useDeleteProductMutation,
	useGetProductAnalyticsQuery,
	useBulkUpdateProductsMutation,
	useGetVendorDashboardStatsQuery,
} = productsApi;
