// store/api/index.js

// ====================== LOCAL IMPORTS FOR GROUPED EXPORTS ======================
import { authApi } from './authApi';
import { baseApi } from './baseApi';
import { categoriesApi } from './categoriesApi';
import { messagesApi } from './messagesApi';
import { productsApi } from './productsApi';
import { reviewsApi } from './reviewsApi';
import { vendorsApi } from './vendorsApi';

import {
	baseQueryWithRetry,
	getCloudinaryUrl,
	processProductsWithImages,
	processVendorsWithImages,
} from './baseApi';

import {
	useLoginWithEmailMutation,
	useLoginWithGoogleMutation,
	useLogoutMutation,
	useRegisterWithEmailMutation,
	useRegisterWithGoogleMutation,
	useValidateSessionQuery,
} from './authApi';

import {
	useGetAllVendorsQuery,
	useGetAnalyticsDataQuery,
	useGetPerformanceMetricsQuery,
	useGetRecentActivitiesQuery,
	useGetVendorAnalyticsQuery,
	useGetVendorByIdQuery,
	useGetVendorDashboardQuery,
	useGetVendorPlanQuery,
	useGetVendorProfileQuery,
	useSearchVendorsQuery,
	useUpdateVendorProfileMutation,
	useValidateVendorSessionQuery,
} from './vendorsApi';

import {
	useCreateVendorCategoryMutation,
	useDeleteVendorCategoryMutation,
	useGetAllCategoriesQuery,
	useGetCategoryByIdQuery,
	useGetCategoryStatsQuery,
	useGetMyCategoriesWithStatsQuery,
	useGetParentCategoriesQuery,
	useGetVendorAvailableCategoriesQuery,
	useGetVendorSelectedCategoriesQuery,
	useUpdateVendorCategoryMutation,
	useUpdateVendorSelectedCategoriesMutation,
} from './categoriesApi';

import {
	useBulkUpdateProductsMutation,
	useCreateProductMutation,
	useDeleteProductMutation,
	useGetAllProductsQuery,
	useGetMyProductsQuery,
	useGetMyTopProductsQuery,
	useGetProductAnalyticsQuery,
	useGetProductByIdQuery,
	useGetVendorDashboardStatsQuery,
	useToggleProductStatusMutation,
	useUpdateProductMutation,
} from './productsApi';

import {
	useDeleteMessageMutation,
	useGetMessageStatsQuery,
	useGetMyMessagesQuery,
	useGetUnreadCountQuery,
	useGetUserMessagesQuery,
	useGetVendorMessagesQuery,
	useMarkMessageAsReadMutation,
	useMarkMultipleAsReadMutation,
	useReplyToMessageMutation,
	useSendMessageMutation,
} from './messagesApi';

import {
	useCreateReviewMutation,
	useDeleteReviewMutation,
	useGetMyReviewsQuery,
	useGetReviewStatsQuery,
	useGetUserReviewsQuery,
	useGetVendorReviewsQuery,
	useRespondToReviewMutation,
	useUpdateReviewMutation,
} from './reviewsApi';

// ====================== API IMPORTS (RE-EXPORTS) ======================
export { authApi } from './authApi';
export { baseApi } from './baseApi';
export { categoriesApi } from './categoriesApi';
export { messagesApi } from './messagesApi';
export { productsApi } from './productsApi';
export { reviewsApi } from './reviewsApi';
export { vendorsApi } from './vendorsApi';

// ====================== UTILITY IMPORTS (RE-EXPORTS) ======================
export {
	baseQueryWithRetry,
	getCloudinaryUrl,
	processProductsWithImages,
	processVendorsWithImages,
} from './baseApi';

// ====================== AUTH API HOOKS (RE-EXPORTS) ======================
export {
	useLoginWithEmailMutation,
	useLoginWithGoogleMutation,
	useLogoutMutation,
	useRegisterWithEmailMutation,
	useRegisterWithGoogleMutation,
	useValidateSessionQuery,
} from './authApi';

// ====================== VENDORS API HOOKS (RE-EXPORTS) ======================
export {
	useGetAllVendorsQuery,
	useGetAnalyticsDataQuery,
	useGetPerformanceMetricsQuery,
	useGetRecentActivitiesQuery,
	useGetVendorAnalyticsQuery,
	useGetVendorByIdQuery,
	useGetVendorDashboardQuery,
	useGetVendorPlanQuery,
	useGetVendorProfileQuery,
	useSearchVendorsQuery,
	useUpdateVendorProfileMutation,
	useValidateVendorSessionQuery,
} from './vendorsApi';

// ====================== CATEGORIES API HOOKS (RE-EXPORTS) ======================
export {
	useCreateVendorCategoryMutation,
	useDeleteVendorCategoryMutation,
	useGetAllCategoriesQuery,
	useGetCategoryByIdQuery,
	useGetCategoryStatsQuery,
	useGetMyCategoriesWithStatsQuery,
	useGetParentCategoriesQuery,
	useGetVendorAvailableCategoriesQuery,
	useGetVendorSelectedCategoriesQuery,
	useUpdateVendorCategoryMutation,
	useUpdateVendorSelectedCategoriesMutation,
} from './categoriesApi';

// ====================== PRODUCTS API HOOKS (RE-EXPORTS) ======================
export {
	useBulkUpdateProductsMutation,
	useCreateProductMutation,
	useDeleteProductMutation,
	useGetAllProductsQuery,
	useGetMyProductsQuery,
	useGetMyTopProductsQuery,
	useGetProductAnalyticsQuery,
	useGetProductByIdQuery,
	useGetVendorDashboardStatsQuery,
	useToggleProductStatusMutation,
	useUpdateProductMutation,
} from './productsApi';

// ====================== MESSAGES API HOOKS (RE-EXPORTS) ======================
export {
	useDeleteMessageMutation,
	useGetMessageStatsQuery,
	useGetMyMessagesQuery,
	useGetUnreadCountQuery,
	useGetUserMessagesQuery,
	useGetVendorMessagesQuery,
	useMarkMessageAsReadMutation,
	useMarkMultipleAsReadMutation,
	useReplyToMessageMutation,
	useSendMessageMutation,
} from './messagesApi';

// ====================== REVIEWS API HOOKS (RE-EXPORTS) ======================
export {
	useCreateReviewMutation,
	useDeleteReviewMutation,
	useGetMyReviewsQuery,
	useGetReviewStatsQuery,
	useGetUserReviewsQuery,
	useGetVendorReviewsQuery,
	useRespondToReviewMutation,
	useUpdateReviewMutation,
} from './reviewsApi';

// ====================== GROUPED EXPORTS FOR CONVENIENCE ======================

// All API objects grouped together
export const apis = {
	authApi,
	baseApi,
	categoriesApi,
	messagesApi,
	productsApi,
	reviewsApi,
	vendorsApi,
};

// All authentication hooks (✅ Now properly scoped)
export const authHooks = {
	useRegisterWithEmailMutation,
	useLoginWithEmailMutation,
	useRegisterWithGoogleMutation,
	useLoginWithGoogleMutation,
	useLogoutMutation,
	useValidateSessionQuery,
};

// All vendor hooks (✅ Now properly scoped)
export const vendorHooks = {
	useGetAllVendorsQuery,
	useGetVendorByIdQuery,
	useGetVendorProfileQuery,
	useUpdateVendorProfileMutation,
	useGetVendorDashboardQuery,
	useGetVendorAnalyticsQuery,
	useGetAnalyticsDataQuery,
	useSearchVendorsQuery,
	useGetRecentActivitiesQuery,
	useGetPerformanceMetricsQuery,
	useValidateVendorSessionQuery,
	useGetVendorPlanQuery,
};

// All category hooks (✅ Now properly scoped)
export const categoryHooks = {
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
};

// All product hooks (✅ Now properly scoped)
export const productHooks = {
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
};

// All message hooks (✅ Now properly scoped)
export const messageHooks = {
	useSendMessageMutation,
	useGetMyMessagesQuery,
	useGetUserMessagesQuery,
	useGetVendorMessagesQuery,
	useGetMessageStatsQuery,
	useGetUnreadCountQuery,
	useMarkMessageAsReadMutation,
	useMarkMultipleAsReadMutation,
	useReplyToMessageMutation,
	useDeleteMessageMutation,
};

// All review hooks (✅ Now properly scoped)
export const reviewHooks = {
	useCreateReviewMutation,
	useGetVendorReviewsQuery,
	useGetMyReviewsQuery,
	useGetUserReviewsQuery,
	useGetReviewStatsQuery,
	useRespondToReviewMutation,
	useUpdateReviewMutation,
	useDeleteReviewMutation,
};

// ====================== DEFAULT EXPORT ======================
export default {
	// API objects
	...apis,

	// ✅ Utility functions (now properly imported)
	getCloudinaryUrl,
	processProductsWithImages,
	processVendorsWithImages,
	baseQueryWithRetry,

	// Grouped hooks
	authHooks,
	vendorHooks,
	categoryHooks,
	productHooks,
	messageHooks,
	reviewHooks,
};
