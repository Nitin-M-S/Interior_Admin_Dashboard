// store/api/index.js - COMPLETE EXPORT FILE

import {
	baseApi,
	baseQueryWithRetry,
	getCloudinaryUrl,
	processProductsWithImages,
	processVendorsWithImages,
} from './baseApi';

// Export the single API
export { baseApi };

// Export utility functions
export {
	baseQueryWithRetry,
	getCloudinaryUrl,
	processProductsWithImages,
	processVendorsWithImages,
};

// Export ALL hooks from the single baseApi
export const {
	// ============= AUTH HOOKS =============
	useValidateSessionQuery,
	useRegisterWithEmailMutation,
	useLoginWithEmailMutation,
	useRegisterWithGoogleMutation,
	useLoginWithGoogleMutation,
	useLogoutMutation,
	useGetProfileQuery,

	// ============= ADMIN AUTH HOOKS =============
	useAdminLoginMutation,
	useAdminLogoutMutation,
	useAdminValidateSessionQuery,

	// ============= ADMIN DASHBOARD HOOKS =============
	useGetAdminStatsQuery,
	useGetDashboardStatsQuery,
	useGetRecentActivitiesQuery,
	useGetTopVendorsQuery,

	// ============= ADMIN VENDOR MANAGEMENT HOOKS =============
	useAdminGetVendorsQuery,
	useAdminGetCategoriesWithVendorQuery,
	useAdminGetVendorByIdQuery,
	useAdminCreateVendorMutation,
	useAdminUpdateVendorStatusMutation,
	useAdminGetPendingVendorsQuery,
	useAdminApproveVendorMutation,
	useAdminRejectVendorMutation,

	// ============= ADMIN PRODUCT MANAGEMENT HOOKS =============
	useAdminGetAllProductsQuery,
	useAdminUpdateProductStatusMutation,
	useAdminGetProductStatsQuery,

	// ============= ADMIN VENDOR CATEGORY MANAGEMENT HOOKS =============
	useAdminGetVendorCategoriesQuery,
	useAdminUpdateVendorCategoriesMutation,

	// ============= ADMIN USER MANAGEMENT HOOKS =============
	useAdminGetUsersQuery,
	useAdminGetUserByIdQuery,
	useAdminUpdateUserStatusMutation,
	useAdminManageUsersQuery,

	// ============= ADMIN PRODUCT MANAGEMENT HOOKS (CONTINUED) =============
	useAdminGetProductsQuery,
	useAdminGetProductByIdQuery,
	useAdminUpdateProductMutation,
	useAdminDeleteProductMutation,
	useAdminGetVendorProductsQuery,
	useAdminCreateProductForVendorMutation,

	// ============= ADMIN CATEGORY MANAGEMENT HOOKS =============
	useAdminGetCategoriesQuery,
	useAdminCreateCategoryMutation,
	useAdminUpdateCategoryMutation,
	useAdminDeleteCategoryMutation,
	useAdminCreateProductMutation,

	// ============= VENDOR HOOKS =============
	useGetAllVendorsQuery,
	useGetVendorByIdQuery,
	useGetVendorProfileQuery,
	useUpdateVendorProfileMutation,
	useGetVendorDashboardQuery,
	useGetVendorAnalyticsQuery,
	useSearchVendorsQuery,
	useGetPerformanceMetricsQuery,
	useValidateVendorSessionQuery,
	useGetVendorPlanQuery,
	useGetAnalyticsDataQuery,
	useGetCategoryBreakdownQuery,
	useDebugVendorProfileQuery,

	// ============= CATEGORY HOOKS =============
	useGetAllCategoriesQuery,
	useGetCategoryByIdQuery,
	useGetCategoryStatsQuery,
	useGetCategoriesForDropdownQuery,
	useGetVendorAvailableCategoriesQuery,
	useGetVendorSelectedCategoriesQuery,
	useUpdateVendorSelectedCategoriesMutation,
	useCreateVendorCategoryMutation,
	useUpdateVendorCategoryMutation,
	useDeleteVendorCategoryMutation,
	useGetParentCategoriesQuery,
	useGetMyCategoriesWithStatsQuery,

	// ============= PLATFORM CATEGORY HOOKS =============
	useCreatePlatformCategoryMutation,
	useUpdatePlatformCategoryMutation,
	useDeletePlatformCategoryMutation,

	// ============= PRODUCT HOOKS =============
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
	useGetProductCategoriesQuery,
	useGetCategoriesQuery,

	// ============= USER HOOKS =============
	useGetUserProfileQuery,
	useUpdateUserProfileMutation,
	useAddToFavoritesMutation,
	useRemoveFromFavoritesMutation,
	useGetFavoritesQuery,
	useGetUserDashboardQuery,
	useDeleteUserAccountMutation,

	// ============= MESSAGE HOOKS =============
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
	useGetVendorMessageStatsQuery,
	useGetVendorUnreadCountQuery,

	// ============= REVIEW HOOKS =============
	useCreateReviewMutation,
	useGetVendorReviewsQuery,
	useGetProductReviewsQuery,
	useGetMyReviewsQuery,
	useGetUserReviewsQuery,
	useGetReviewStatsQuery,
	useGetMyReviewStatsQuery,
	useRespondToReviewMutation,
	useUpdateReviewMutation,
	useDeleteReviewMutation,
	useGetPendingReviewsQuery,
	useApproveReviewMutation,
	useRejectReviewMutation,
	useUpdateVendorMutation,

	// ============= ORDER HOOKS =============
	useCreateOrderMutation,

	// ============= SEARCH HOOKS =============
	useGlobalSearchQuery,
	useSearchSuggestionsQuery,
	useAdvancedSearchQuery,
	useSearchByLocationQuery,
	useGetSearchAnalyticsQuery,

	// ============= UPLOAD HOOKS =============
	useUploadImageMutation,
	useUploadDocumentMutation,
	useDeleteFileMutation,

	useAdminGetAllVendorsQuery,
	useDeleteVendorMutation,
	useAdminUpdateVendorMutation,
	useAdminDeleteVendorMutation,
	useUpdateVendorStatusMutation,
	useUpdateVendorImagesMutation,
	useGetAvailableTagsQuery,
	useGetPopularTagsQuery,
	useGetAllTagsQuery,
	useAddTagMutation,
	useGetTagStatsQuery,
	useBulkTagOperationsMutation,
} = baseApi;

// ============= GROUPED HOOKS FOR BETTER ORGANIZATION =============

export const authHooks = {
	useValidateSessionQuery,
	useRegisterWithEmailMutation,
	useLoginWithEmailMutation,
	useRegisterWithGoogleMutation,
	useLoginWithGoogleMutation,
	useLogoutMutation,
	useGetProfileQuery,
};

export const adminHooks = {
	// Admin Auth
	useAdminLoginMutation,
	useAdminLogoutMutation,
	useAdminValidateSessionQuery,

	// Admin Dashboard
	useGetAdminStatsQuery,
	useGetDashboardStatsQuery,
	useGetRecentActivitiesQuery,
	useGetTopVendorsQuery,

	// Admin Vendor Management
	useAdminGetVendorsQuery,
	useAdminGetCategoriesWithVendorQuery,
	useAdminGetVendorByIdQuery,
	useAdminCreateVendorMutation,
	useAdminUpdateVendorStatusMutation,

	useAdminGetPendingVendorsQuery,
	useAdminApproveVendorMutation,
	useAdminRejectVendorMutation,

	// Admin Product Management
	useAdminGetAllProductsQuery,
	useAdminUpdateProductStatusMutation,
	useAdminGetProductStatsQuery,
	useAdminGetProductsQuery,
	useAdminGetProductByIdQuery,
	useAdminUpdateProductMutation,
	useAdminDeleteProductMutation,
	useAdminGetVendorProductsQuery,
	useAdminCreateProductForVendorMutation,

	// Admin Vendor Category Management
	useAdminGetVendorCategoriesQuery,
	useAdminUpdateVendorCategoriesMutation,

	// Admin User Management
	useAdminGetUsersQuery,
	useAdminGetUserByIdQuery,
	useAdminUpdateUserStatusMutation,
	useAdminManageUsersQuery,

	// Admin Category Management
	useAdminGetCategoriesQuery,
	useAdminCreateCategoryMutation,
	useAdminUpdateCategoryMutation,
	useAdminDeleteCategoryMutation,
};

export const vendorHooks = {
	useGetAllVendorsQuery,
	useGetVendorByIdQuery,
	useGetVendorProfileQuery,
	useUpdateVendorProfileMutation,
	useGetVendorDashboardQuery,
	useGetVendorAnalyticsQuery,
	useSearchVendorsQuery,
	useGetPerformanceMetricsQuery,
	useValidateVendorSessionQuery,
	useGetVendorPlanQuery,
	useGetAnalyticsDataQuery,
	useGetCategoryBreakdownQuery,
	useDebugVendorProfileQuery,
};

export const categoryHooks = {
	useGetAllCategoriesQuery,
	useGetCategoryByIdQuery,
	useGetCategoryStatsQuery,
	useGetCategoriesForDropdownQuery,
	useGetVendorAvailableCategoriesQuery,
	useGetVendorSelectedCategoriesQuery,
	useUpdateVendorSelectedCategoriesMutation,
	useCreateVendorCategoryMutation,
	useUpdateVendorCategoryMutation,
	useDeleteVendorCategoryMutation,
	useGetParentCategoriesQuery,
	useGetMyCategoriesWithStatsQuery,
	useCreatePlatformCategoryMutation,
	useUpdatePlatformCategoryMutation,
	useDeletePlatformCategoryMutation,
};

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
	useGetProductCategoriesQuery,
	useGetCategoriesQuery,
};

export const userHooks = {
	useGetUserProfileQuery,
	useUpdateUserProfileMutation,
	useAddToFavoritesMutation,
	useRemoveFromFavoritesMutation,
	useGetFavoritesQuery,
	useGetUserDashboardQuery,
	useDeleteUserAccountMutation,
};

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
	useGetVendorMessageStatsQuery,
	useGetVendorUnreadCountQuery,
};

export const reviewHooks = {
	useCreateReviewMutation,
	useGetVendorReviewsQuery,
	useGetProductReviewsQuery,
	useGetMyReviewsQuery,
	useGetUserReviewsQuery,
	useGetReviewStatsQuery,
	useGetMyReviewStatsQuery,
	useRespondToReviewMutation,
	useUpdateReviewMutation,
	useDeleteReviewMutation,
	useGetPendingReviewsQuery,
	useApproveReviewMutation,
	useRejectReviewMutation,
};

export const searchHooks = {
	useGlobalSearchQuery,
	useSearchSuggestionsQuery,
	useAdvancedSearchQuery,
	useSearchByLocationQuery,
	useGetSearchAnalyticsQuery,
};

export const uploadHooks = {
	useUploadImageMutation,
	useUploadDocumentMutation,
	useDeleteFileMutation,
};

export const orderHooks = {
	useCreateOrderMutation,
};
