// store/api/baseApi.js
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Rate limiting queue implementation
class RequestQueue {
	constructor() {
		this.queue = [];
		this.processing = false;
		this.minDelay = 100;
		this.maxRequestsPerSecond = 10;
		this.lastRequestTime = 0;
	}

	async addRequest(requestFn, priority = 0) {
		return new Promise((resolve, reject) => {
			this.queue.push({
				fn: requestFn,
				resolve,
				reject,
				priority,
				timestamp: Date.now(),
			});
			this.queue.sort((a, b) => b.priority - a.priority);
			if (!this.processing) {
				this.processQueue();
			}
		});
	}

	async processQueue() {
		if (this.processing || this.queue.length === 0) return;

		this.processing = true;
		while (this.queue.length > 0) {
			const request = this.queue.shift();
			const now = Date.now();
			const timeSinceLastRequest = now - this.lastRequestTime;

			if (timeSinceLastRequest < this.minDelay) {
				await new Promise((resolve) =>
					setTimeout(resolve, this.minDelay - timeSinceLastRequest)
				);
			}

			try {
				const result = await request.fn();
				request.resolve(result);
				this.lastRequestTime = Date.now();
			} catch (error) {
				if (
					error.message.includes('Rate limited') ||
					error.message.includes('429')
				) {
					console.warn('Rate limited, re-queuing request...');
					this.queue.unshift({ ...request, priority: request.priority - 1 });
					await new Promise((resolve) => setTimeout(resolve, 2000));
				} else {
					request.reject(error);
				}
			}
		}
		this.processing = false;
	}
}

const requestQueue = new RequestQueue();

// Cloudinary helpers
export const getCloudinaryUrl = (publicId, options = {}) => {
	if (!publicId) return null;
	if (publicId.startsWith('http')) return publicId;

	const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
	const CLOUDINARY_BASE_URL =
		import.meta.env.VITE_CLOUDINARY_BASE_URL || 'https://res.cloudinary.com';

	if (!CLOUDINARY_CLOUD_NAME) {
		console.warn('Cloudinary cloud name not configured');
		return '/placeholder-image.jpg';
	}

	const defaultTransforms = 'w_800,h_600,c_fill,q_auto,f_auto';
	const customTransforms = options.transforms || defaultTransforms;
	return `${CLOUDINARY_BASE_URL}/${CLOUDINARY_CLOUD_NAME}/image/upload/${customTransforms}/${publicId}`;
};

// Base query with authentication and rate limiting
const baseQuery = fetchBaseQuery({
	baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api',
	prepareHeaders: (headers, { getState }) => {
		const token = localStorage.getItem('token');
		if (token) {
			headers.set('authorization', `Bearer ${token}`);
		}
		return headers;
	},
});

// Enhanced base query with retry logic
const baseQueryWithRetry = async (args, api, extraOptions) => {
	const requestFn = () => baseQuery(args, api, extraOptions);

	try {
		const result = await requestQueue.addRequest(
			requestFn,
			extraOptions?.priority || 0
		);

		// Handle authentication errors
		if (result.error?.status === 401) {
			console.error('Authentication failed - clearing invalid token');
			localStorage.removeItem('token');
			localStorage.removeItem('user');
			localStorage.removeItem('vendorData');

			if (!window.location.pathname.includes('/login')) {
				window.location.href = '/login';
			}
		}

		return result;
	} catch (error) {
		return { error: { status: 'FETCH_ERROR', error: error.message } };
	}
};

// Process images for products/vendors
export const processProductsWithImages = (products) => {
	if (!Array.isArray(products)) return [];
	return products.map((product) => ({
		...product,
		imageUrl: getCloudinaryUrl(product.thumbnailImage, {
			transforms: 'w_400,h_300,c_fill,q_auto,f_auto',
		}),
		galleryUrls:
			product.galleryImages?.map((img) =>
				getCloudinaryUrl(img, {
					transforms: 'w_400,h_300,c_fill,q_auto,f_auto',
				})
			) || [],
		originalThumbnail: product.thumbnailImage,
		originalGallery: product.galleryImages,
	}));
};

export const processVendorsWithImages = (vendors) => {
	if (!Array.isArray(vendors)) return [];
	return vendors.map((vendor) => ({
		...vendor,
		profileImageUrl: getCloudinaryUrl(vendor.images?.profileImage, {
			transforms: 'w_300,h_300,c_fill,q_auto,f_auto',
		}),
		coverImageUrl: getCloudinaryUrl(vendor.images?.coverImage, {
			transforms: 'w_800,h_400,c_fill,q_auto,f_auto',
		}),
		portfolioUrls:
			vendor.images?.portfolio?.map((img) =>
				getCloudinaryUrl(img, {
					transforms: 'w_400,h_300,c_fill,q_auto,f_auto',
				})
			) || [],
		originalImages: vendor.images,
	}));
};

// ✅ CREATE BASE API USING createApi
export const baseApi = createApi({
	reducerPath: 'baseApi',
	baseQuery: baseQueryWithRetry,
	tagTypes: [
		'Auth',
		'User',
		'Vendor',
		'VendorProfile',
		'Product',
		'MyProduct',
		'Category',
		'VendorCategory',
		'Message',
		'Review',
		'Dashboard',
		'Analytics',
	],
	endpoints: () => ({}),
});

export { baseQueryWithRetry };
