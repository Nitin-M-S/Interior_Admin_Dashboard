// store/api/reviewsApi.js
import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithRetry } from './baseApi';

export const reviewsApi = createApi({
	reducerPath: 'reviewsApi',
	baseQuery: baseQueryWithRetry,
	tagTypes: ['Review', 'ReviewStats'],
	endpoints: (builder) => ({
		// Create review
		createReview: builder.mutation({
			query: ({ reviewData, images = null }) => {
				const formData = new FormData();

				// Add review data
				Object.entries(reviewData).forEach(([key, value]) => {
					formData.append(key, value);
				});

				// Add images if provided
				if (images?.length > 0) {
					Array.from(images).forEach((image) => {
						formData.append('images', image);
					});
				}

				return {
					url: '/reviews',
					method: 'POST',
					body: formData,
				};
			},
			invalidatesTags: ['Review', 'ReviewStats'],
		}),

		// Get reviews for a vendor
		getVendorReviews: builder.query({
			query: ({ vendorId, page = 1, limit = 10 }) =>
				`/reviews/vendor/${vendorId}?page=${page}&limit=${limit}`,
			providesTags: ['Review'],
		}),

		// Get vendor's received reviews
		getMyReviews: builder.query({
			query: (filters = {}) => {
				const queryParams = new URLSearchParams();
				Object.entries(filters).forEach(([key, value]) => {
					if (value !== null && value !== undefined && value !== '') {
						queryParams.append(key, value);
					}
				});
				return `/reviews/vendor/my-reviews?${queryParams.toString()}`;
			},
			providesTags: ['Review'],
		}),

		// Get user's reviews
		getUserReviews: builder.query({
			query: () => '/reviews/my-reviews',
			providesTags: ['Review'],
		}),

		// Get review statistics
		getReviewStats: builder.query({
			query: () => '/reviews/vendor/stats',
			providesTags: ['ReviewStats'],
		}),

		// Respond to review
		respondToReview: builder.mutation({
			query: ({ reviewId, response }) => ({
				url: `/reviews/${reviewId}/respond`,
				method: 'POST',
				body: { response },
			}),
			invalidatesTags: ['Review'],
		}),

		// Update review
		updateReview: builder.mutation({
			query: ({ reviewId, reviewData, images = null }) => {
				const formData = new FormData();

				// Add review data
				Object.entries(reviewData).forEach(([key, value]) => {
					formData.append(key, value);
				});

				// Add images if provided
				if (images?.length > 0) {
					Array.from(images).forEach((image) => {
						formData.append('images', image);
					});
				}

				return {
					url: `/reviews/${reviewId}`,
					method: 'PUT',
					body: formData,
				};
			},
			invalidatesTags: ['Review', 'ReviewStats'],
		}),

		// Delete review
		deleteReview: builder.mutation({
			query: (reviewId) => ({
				url: `/reviews/${reviewId}`,
				method: 'DELETE',
			}),
			invalidatesTags: ['Review', 'ReviewStats'],
		}),
	}),
});

export const {
	useCreateReviewMutation,
	useGetVendorReviewsQuery,
	useGetMyReviewsQuery,
	useGetUserReviewsQuery,
	useGetReviewStatsQuery,
	useRespondToReviewMutation,
	useUpdateReviewMutation,
	useDeleteReviewMutation,
} = reviewsApi;
