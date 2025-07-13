// src/context/VendorContext.jsx

import React, {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
} from 'react';

import {
	authAPI,
	categoryAPI,
	dashboardAPI,
	messagesAPI,
	productsAPI,
	reviewsAPI,
	vendorsAPI,
	vendorUtils,
} from '../api';

// Create the Vendor Context
const VendorContext = createContext();

// Custom hook to use the vendor context
export const useVendor = () => {
	const context = useContext(VendorContext);
	if (!context) {
		throw new Error('useVendor must be used within VendorProvider');
	}
	return context;
};

// Main Vendor Provider Component
export const VendorProvider = ({ children }) => {
	// ====================== CORE STATE MANAGEMENT ======================
	// Vendor-specific data
	const [vendor, setVendor] = useState(null);
	const [categories, setCategories] = useState([]);
	const [products, setProducts] = useState([]);
	const [reviews, setReviews] = useState([]);
	const [messages, setMessages] = useState([]);
	const [topProducts, setTopProducts] = useState([]);
	const [dashboardStats, setDashboardStats] = useState(null);
	const [analytics, setAnalytics] = useState(null);

	// Enhanced category arrays for AddCategory component
	const [platformCategories, setPlatformCategories] = useState([]);
	const [selectedCategories, setSelectedCategories] = useState([]);
	const [vendorCategories, setVendorCategories] = useState([]);
	const [availableCategories, setAvailableCategories] = useState([]);

	// Authentication & Session State
	const [isAuthenticated, setIsAuthenticated] = useState(false);
	const [user, setUser] = useState(null);
	const [sessionChecked, setSessionChecked] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);
	const [dataLoaded, setDataLoaded] = useState(false);

	// UI State
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const [notifications, setNotifications] = useState([]);
	const [unreadMessageCount, setUnreadMessageCount] = useState(0);

	// ====================== RATE LIMITING PREVENTION ======================
	const authCheckInProgress = useRef(false);
	const lastAuthCheck = useRef(0);
	const authCheckCooldown = 5000;
	const dataInitialized = useRef(false);
	const apiCallQueue = useRef([]);
	const isProcessingQueue = useRef(false);

	// ====================== UTILITY FUNCTIONS ======================

	const addNotification = useCallback((notification) => {
		const id = Date.now();
		const newNotification = { ...notification, id };
		setNotifications((prev) => [...prev, newNotification]);

		if (notification.duration) {
			setTimeout(() => {
				setNotifications((prev) => prev.filter((n) => n.id !== id));
			}, notification.duration);
		}
	}, []);

	// ====================== API QUEUE MANAGEMENT ======================

	const processApiQueue = useCallback(async () => {
		if (isProcessingQueue.current || apiCallQueue.current.length === 0) {
			return;
		}

		isProcessingQueue.current = true;
		while (apiCallQueue.current.length > 0) {
			const { call, resolve, reject, delay } = apiCallQueue.current.shift();
			try {
				if (delay > 0) {
					await new Promise((r) => setTimeout(r, delay));
				}
				const result = await call();
				resolve(result);
			} catch (error) {
				if (
					error.message.includes('Rate limited') ||
					error.message.includes('Too Many Requests') ||
					error.message.includes('429')
				) {
					console.warn('Rate limited, retrying call later...');
					apiCallQueue.current.unshift({
						call,
						resolve,
						reject,
						delay: 2000,
						priority: 0,
						timestamp: Date.now(),
					});
					await new Promise((r) => setTimeout(r, 1000));
				} else {
					reject(error);
				}
			}
		}
		isProcessingQueue.current = false;
	}, []);

	const queueApiCall = useCallback(
		async (apiCall, delay = 0, priority = 0) => {
			return new Promise((resolve, reject) => {
				apiCallQueue.current.push({
					call: apiCall,
					resolve,
					reject,
					delay,
					priority,
					timestamp: Date.now(),
				});

				apiCallQueue.current.sort((a, b) => b.priority - a.priority);

				if (!isProcessingQueue.current) {
					processApiQueue();
				}
			});
		},
		[processApiQueue]
	);

	// ====================== DATA INITIALIZATION FUNCTIONS ======================

	const initializeVendorDataBackground = useCallback(async () => {
		if (!authAPI.isAuthenticated()) {
			return;
		}

		try {
			console.log('Loading vendor data in background...');
			const promises = [
				queueApiCall(() => categoryAPI.getMyCategories(), 0, 3),
				queueApiCall(() => productsAPI.getMyProducts({ limit: 50 }), 200, 3),
				queueApiCall(() => productsAPI.getMyTopProducts('views', 6), 400, 2),
				queueApiCall(() => messagesAPI.getMyMessages({ limit: 20 }), 600, 2),
				queueApiCall(() => reviewsAPI.getMyReviews({ limit: 20 }), 800, 2),
			];

			const results = await Promise.allSettled(promises);

			// Process successful results
			results.forEach((result, index) => {
				if (result.status === 'fulfilled' && result.value.success) {
					switch (index) {
						case 0: // Categories
							if (result.value.data) {
								setCategories(
									Array.isArray(result.value.data) ? result.value.data : []
								);
							}
							break;
						case 1: // Products
							if (result.value.data?.products) {
								setProducts(result.value.data.products);
							}
							break;
						case 2: // Top Products
							if (result.value.data?.products) {
								setTopProducts(result.value.data.products);
							}
							break;
						case 3: // Messages
							if (result.value.data?.messages) {
								setMessages(result.value.data.messages);
								const unreadCount = result.value.data.messages.filter(
									(msg) => msg.status === 'unread'
								).length;
								setUnreadMessageCount(unreadCount);
							}
							break;
						case 4: // Reviews
							if (result.value.data?.reviews) {
								setReviews(result.value.data.reviews);
							}
							break;
					}
				}
			});

			setDataLoaded(true);
			console.log('Background vendor data loaded successfully');
		} catch (error) {
			console.error('Failed to load vendor data in background:', error);
		}
	}, [queueApiCall]);

	const initializeVendorData = useCallback(async () => {
		if (!authAPI.isAuthenticated() || dataLoaded) {
			return;
		}

		try {
			setLoading(true);
			setError(null);
			console.log('Loading vendor data...');

			const loadDataWithDelay = async (apiCall, delay = 100, priority = 2) => {
				return queueApiCall(apiCall, delay, priority);
			};

			// Load categories first
			try {
				const categoriesResponse = await loadDataWithDelay(
					() => categoryAPI.getMyCategories(),
					0,
					4
				);
				if (categoriesResponse.success && categoriesResponse.data) {
					setCategories(
						Array.isArray(categoriesResponse.data)
							? categoriesResponse.data
							: []
					);
				}
			} catch (error) {
				console.warn('Failed to load categories:', error);
			}

			// Load products
			try {
				const productsResponse = await loadDataWithDelay(
					() => productsAPI.getMyProducts({ limit: 50 }),
					300,
					4
				);
				if (productsResponse.success && productsResponse.data?.products) {
					setProducts(productsResponse.data.products);
				}
			} catch (error) {
				console.warn('Failed to load products:', error);
			}

			// Load top products
			try {
				const topProductsResponse = await loadDataWithDelay(
					() => productsAPI.getMyTopProducts('views', 6),
					600,
					3
				);
				if (topProductsResponse.success && topProductsResponse.data?.products) {
					setTopProducts(topProductsResponse.data.products);
				}
			} catch (error) {
				console.warn('Failed to load top products:', error);
			}

			// Load messages
			try {
				const messagesResponse = await loadDataWithDelay(
					() => messagesAPI.getMyMessages({ limit: 20 }),
					900,
					3
				);
				if (messagesResponse.success && messagesResponse.data?.messages) {
					setMessages(messagesResponse.data.messages);
					const unreadCount = messagesResponse.data.messages.filter(
						(msg) => msg.status === 'unread'
					).length;
					setUnreadMessageCount(unreadCount);
				}
			} catch (error) {
				console.warn('Failed to load messages:', error);
			}

			// Load reviews
			try {
				const reviewsResponse = await loadDataWithDelay(
					() => reviewsAPI.getMyReviews({ limit: 20 }),
					1200,
					2
				);
				if (reviewsResponse.success && reviewsResponse.data?.reviews) {
					setReviews(reviewsResponse.data.reviews);
				}
			} catch (error) {
				console.warn('Failed to load reviews:', error);
			}

			// Load dashboard stats
			try {
				const dashboardResponse = await loadDataWithDelay(
					() => dashboardAPI.getVendorDashboard(),
					1500,
					2
				);
				if (dashboardResponse.success && dashboardResponse.data) {
					setDashboardStats(dashboardResponse.data);
				}
			} catch (error) {
				console.warn('Failed to load dashboard stats:', error);
			}

			setDataLoaded(true);
			console.log('Vendor data loaded successfully');
		} catch (error) {
			console.error('Failed to load vendor data:', error);
			setError(error.message);
			if (
				error.message.includes('Session expired') ||
				error.message.includes('Unauthorized')
			) {
				await handleLogout();
			}
		} finally {
			setLoading(false);
		}
	}, [queueApiCall, dataLoaded]);

	// ====================== AUTHENTICATION MANAGEMENT ======================

	const debouncedAuthCheck = useCallback(async () => {
		const now = Date.now();
		if (authCheckInProgress.current) {
			console.log('Auth check already in progress, skipping...');
			return;
		}
		if (now - lastAuthCheck.current < authCheckCooldown) {
			console.log('Auth check cooldown active, skipping...');
			return;
		}

		authCheckInProgress.current = true;
		lastAuthCheck.current = now;
		try {
			await checkAuthentication();
		} finally {
			authCheckInProgress.current = false;
		}
	}, []);

	const checkAuthentication = useCallback(async () => {
		try {
			const hasToken = authAPI.isAuthenticated();
			const storedUser = authAPI.getCurrentUser();

			if (!hasToken || !storedUser) {
				setIsAuthenticated(false);
				setUser(null);
				setVendor(null);
				setSessionChecked(true);
				return;
			}

			const cachedVendor = vendorUtils.getCachedVendorData();
			console.log('Vendor : ', cachedVendor);
			if (cachedVendor && !dataInitialized.current) {
				console.log('Using cached vendor data');
				setIsAuthenticated(true);
				setUser(storedUser);
				setVendor(cachedVendor);
				setSessionChecked(true);

				setTimeout(() => {
					if (!dataInitialized.current) {
						dataInitialized.current = true;
						initializeVendorDataBackground();
					}
				}, 100);
				return;
			}

			console.log('Fetching fresh vendor profile data');
			try {
				const response = await queueApiCall(
					() => vendorsAPI.getVendorProfile(),
					0,
					5
				);

				if (response.success && response.data?.vendor) {
					setIsAuthenticated(true);
					setUser(storedUser);
					setVendor(response.data.vendor);
					vendorUtils.cacheVendorData(response.data.vendor);

					if (!dataInitialized.current) {
						dataInitialized.current = true;
						await initializeVendorData();
					}
				} else {
					throw new Error('Invalid session');
				}
			} catch (apiError) {
				console.error('Token validation failed:', apiError);
				if (
					apiError.message.includes('Rate limited') ||
					apiError.message.includes('Too Many Requests') ||
					apiError.message.includes('429')
				) {
					console.log('Rate limited - using cached data if available');
					const fallbackVendor = vendorUtils.getCachedVendorData();
					if (fallbackVendor) {
						setIsAuthenticated(true);
						setUser(storedUser);
						setVendor(fallbackVendor);
						setSessionChecked(true);
						return;
					}
				}
				await handleLogout();
			}
		} catch (error) {
			console.error('Authentication check failed:', error);
			setError('Authentication verification failed');
			setIsAuthenticated(false);
			setUser(null);
		} finally {
			setSessionChecked(true);
		}
	}, [queueApiCall, initializeVendorData, initializeVendorDataBackground]);

	const initializeApp = useCallback(async () => {
		try {
			setLoading(true);
			const cachedUser = authAPI.getCurrentUser();
			const cachedVendor = vendorUtils.getCachedVendorData();
			console.log(cachedUser);
			console.log('Vendor : '.cachedVendor);

			if (cachedUser && cachedVendor) {
				console.log('Using cached authentication data');
				setIsAuthenticated(true);
				setUser(cachedUser);
				setVendor(cachedVendor);
				setSessionChecked(true);
				setDataLoaded(true);

				setTimeout(() => {
					if (!dataInitialized.current) {
						dataInitialized.current = true;
						initializeVendorDataBackground();
					}
				}, 500);
				return;
			}

			await debouncedAuthCheck();
		} catch (error) {
			console.error('App initialization failed:', error);
			setError('Failed to initialize application');
		} finally {
			setLoading(false);
		}
	}, [debouncedAuthCheck, initializeVendorDataBackground]);

	// ====================== AUTHENTICATION FUNCTIONS ======================

	const handleLogin = async (credentials, method = 'email') => {
		try {
			setLoading(true);
			setError(null);
			lastAuthCheck.current = 0;
			dataInitialized.current = false;

			let response;
			if (method === 'email') {
				response = await authAPI.login(credentials);
			} else if (method === 'google') {
				response = await authAPI.loginWithGoogle();
			}

			if (response.success) {
				setIsAuthenticated(true);
				setUser(response.user);

				try {
					const vendorResponse = await queueApiCall(
						() => vendorsAPI.getVendorProfile(),
						200,
						5
					);
					if (vendorResponse.success && vendorResponse.data?.vendor) {
						setVendor(vendorResponse.data.vendor);
						vendorUtils.cacheVendorData(vendorResponse.data.vendor);
					}
				} catch (profileError) {
					console.warn(
						'Failed to load vendor profile immediately:',
						profileError
					);
				}

				setTimeout(() => {
					if (!dataInitialized.current) {
						dataInitialized.current = true;
						initializeVendorDataBackground();
					}
				}, 500);

				return response;
			}
			throw new Error(response.message || 'Login failed');
		} catch (error) {
			console.error('Login failed:', error);
			setError(error.message);
			throw error;
		} finally {
			setLoading(false);
		}
	};

	const handleRegister = async (userData, method = 'email') => {
		try {
			setLoading(true);
			setError(null);

			let response;
			if (method === 'email') {
				response = await authAPI.register({
					...userData,
					role: 'vendor',
				});
			} else if (method === 'google') {
				response = await authAPI.registerWithGoogle();
			}

			if (response.success) {
				setIsAuthenticated(true);
				setUser(response.user);

				try {
					const vendorResponse = await queueApiCall(
						() => vendorsAPI.getVendorProfile(),
						300,
						5
					);
					if (vendorResponse.success && vendorResponse.data?.vendor) {
						setVendor(vendorResponse.data.vendor);
						vendorUtils.cacheVendorData(vendorResponse.data.vendor);
					}
				} catch (profileError) {
					console.warn(
						'Failed to load vendor profile after registration:',
						profileError
					);
				}

				return response;
			}
			throw new Error(response.message || 'Registration failed');
		} catch (error) {
			console.error('Registration failed:', error);
			setError(error.message);
			throw error;
		} finally {
			setLoading(false);
		}
	};

	const handleLogout = async () => {
		try {
			await authAPI.logout();
		} catch (error) {
			console.error('Logout API error:', error);
		} finally {
			// Reset all state
			setIsAuthenticated(false);
			setUser(null);
			setVendor(null);
			setCategories([]);
			setProducts([]);
			setReviews([]);
			setMessages([]);
			setTopProducts([]);
			setDashboardStats(null);
			setAnalytics(null);
			setError(null);
			setDataLoaded(false);
			setUnreadMessageCount(0);
			setNotifications([]);

			// Reset enhanced category states
			setPlatformCategories([]);
			setSelectedCategories([]);
			setVendorCategories([]);
			setAvailableCategories([]);

			// Reset refs
			authCheckInProgress.current = false;
			lastAuthCheck.current = 0;
			dataInitialized.current = false;
			apiCallQueue.current = [];
			isProcessingQueue.current = false;

			vendorUtils.clearVendorCache();
		}
	};

	// ====================== ENHANCED CATEGORY FUNCTIONS FOR ADDCATEGORY ======================

	const loadEnhancedCategoryData = async () => {
		try {
			const [platformResponse, selectedResponse, availableResponse] =
				await Promise.allSettled([
					queueApiCall(() => categoryAPI.getAllCategories(), 0, 3),
					queueApiCall(() => categoryAPI.getVendorSelectedCategories(), 100, 3),
					queueApiCall(
						() => categoryAPI.getVendorAvailableCategories(),
						200,
						3
					),
				]);

			if (
				platformResponse.status === 'fulfilled' &&
				platformResponse.value.success
			) {
				setPlatformCategories(platformResponse.value.data || []);
			}

			if (
				selectedResponse.status === 'fulfilled' &&
				selectedResponse.value.success
			) {
				setSelectedCategories(selectedResponse.value.data || []);
			}

			if (
				availableResponse.status === 'fulfilled' &&
				availableResponse.value.success
			) {
				const available = availableResponse.value.data || [];
				setAvailableCategories(available);
				setVendorCategories(available.filter((cat) => cat.source === 'vendor'));
			}
		} catch (error) {
			console.error('Failed to load enhanced category data:', error);
		}
	};

	const updateSelectedCategories = async (selectedCategoryTitles) => {
		try {
			setLoading(true);
			setError(null);

			const response = await queueApiCall(
				() =>
					categoryAPI.updateVendorSelectedCategories(selectedCategoryTitles),
				100,
				4
			);

			if (response.success) {
				setSelectedCategories(selectedCategoryTitles);
				addNotification({
					type: 'success',
					message: 'Category selection updated successfully',
					duration: 3000,
				});
				return response;
			}
			throw new Error(
				response.message || 'Failed to update category selection'
			);
		} catch (error) {
			console.error('Failed to update selected categories:', error);
			setError(error.message);
			throw error;
		} finally {
			setLoading(false);
		}
	};

	const addVendorCategory = async (categoryData, image) => {
		try {
			setLoading(true);
			setError(null);

			const response = await queueApiCall(
				() => categoryAPI.createVendorCategory(categoryData, image),
				200,
				4
			);

			if (response.success && response.data?.category) {
				const newCategory = response.data.category;
				setVendorCategories((prev) => [...prev, newCategory]);
				setAvailableCategories((prev) => [...prev, newCategory]);

				addNotification({
					type: 'success',
					message: 'Category created successfully',
					duration: 3000,
				});
				return newCategory;
			}
			throw new Error(response.message || 'Failed to create category');
		} catch (error) {
			console.error('Failed to add vendor category:', error);
			setError(error.message);
			throw error;
		} finally {
			setLoading(false);
		}
	};

	// ====================== ALL API FUNCTIONS FROM api.js ======================

	// Category Functions
	const getAllCategories = async (type = null) => {
		try {
			const response = await queueApiCall(
				() => categoryAPI.getAllCategories(type),
				100,
				2
			);
			return response;
		} catch (error) {
			console.error('Get all categories error:', error);
			throw error;
		}
	};

	const getCategoryById = async (id) => {
		try {
			const response = await queueApiCall(
				() => categoryAPI.getCategoryById(id),
				100,
				2
			);
			return response;
		} catch (error) {
			console.error('Get category by ID error:', error);
			throw error;
		}
	};

	const addCategory = async (categoryData, image) => {
		try {
			setLoading(true);
			setError(null);

			const response = await queueApiCall(
				() => categoryAPI.createMyCategory(categoryData, image),
				200,
				4
			);

			if (response.success && response.data?.category) {
				const newCategory = response.data.category;
				setCategories((prev) => [...prev, newCategory]);

				addNotification({
					type: 'success',
					message: 'Category added successfully',
					duration: 3000,
				});
				return newCategory;
			}
			throw new Error(response.message || 'Failed to create category');
		} catch (error) {
			console.error('Failed to add category:', error);
			setError(error.message);
			throw error;
		} finally {
			setLoading(false);
		}
	};

	const updateCategory = async (categoryId, categoryData, image) => {
		try {
			setLoading(true);
			setError(null);

			const response = await queueApiCall(
				() => categoryAPI.updateMyCategory(categoryId, categoryData, image),
				200,
				4
			);

			if (response.success && response.data?.category) {
				const updatedCategory = response.data.category;
				setCategories((prev) =>
					prev.map((cat) =>
						cat.id === categoryId || cat._id === categoryId
							? updatedCategory
							: cat
					)
				);

				addNotification({
					type: 'success',
					message: 'Category updated successfully',
					duration: 3000,
				});
				return updatedCategory;
			}
			throw new Error(response.message || 'Failed to update category');
		} catch (error) {
			console.error('Failed to update category:', error);
			setError(error.message);
			throw error;
		} finally {
			setLoading(false);
		}
	};

	const deleteCategory = async (categoryId) => {
		try {
			setLoading(true);
			setError(null);

			const response = await queueApiCall(
				() => categoryAPI.deleteMyCategory(categoryId),
				200,
				4
			);

			if (response.success) {
				setCategories((prev) =>
					prev.filter((cat) => cat.id !== categoryId && cat._id !== categoryId)
				);

				addNotification({
					type: 'success',
					message: 'Category deleted successfully',
					duration: 3000,
				});
				return true;
			}
			throw new Error(response.message || 'Failed to delete category');
		} catch (error) {
			console.error('Failed to delete category:', error);
			setError(error.message);
			throw error;
		} finally {
			setLoading(false);
		}
	};

	// Product Functions
	const getAllProducts = async (filters = {}) => {
		try {
			const response = await queueApiCall(
				() => productsAPI.getAllProducts(filters),
				100,
				2
			);
			return response;
		} catch (error) {
			console.error('Get all products error:', error);
			throw error;
		}
	};

	const getProductById = async (id) => {
		try {
			const response = await queueApiCall(
				() => productsAPI.getProductById(id),
				100,
				2
			);
			return response;
		} catch (error) {
			console.error('Get product by ID error:', error);
			throw error;
		}
	};

	const addProduct = async (productData, images = {}) => {
		try {
			setLoading(true);
			setError(null);

			const response = await queueApiCall(
				() => productsAPI.createMyProduct(productData, images),
				300,
				4
			);

			if (response.success && response.data?.product) {
				const newProduct = response.data.product;
				setProducts((prev) => [...prev, newProduct]);

				addNotification({
					type: 'success',
					message: 'Product added successfully',
					duration: 3000,
				});
				return newProduct;
			}
			throw new Error(response.message || 'Failed to create product');
		} catch (error) {
			console.error('Failed to add product:', error);
			setError(error.message);
			throw error;
		} finally {
			setLoading(false);
		}
	};

	const updateProduct = async (productId, productData, images = {}) => {
		try {
			setLoading(true);
			setError(null);

			const response = await queueApiCall(
				() => productsAPI.updateMyProduct(productId, productData, images),
				300,
				4
			);

			if (response.success && response.data?.product) {
				const updatedProduct = response.data.product;
				setProducts((prev) =>
					prev.map((prod) =>
						prod.id === productId || prod._id === productId
							? updatedProduct
							: prod
					)
				);

				setTopProducts((prev) =>
					prev.map((prod) =>
						prod.id === productId || prod._id === productId
							? updatedProduct
							: prod
					)
				);

				addNotification({
					type: 'success',
					message: 'Product updated successfully',
					duration: 3000,
				});
				return updatedProduct;
			}
			throw new Error(response.message || 'Failed to update product');
		} catch (error) {
			console.error('Failed to update product:', error);
			setError(error.message);
			throw error;
		} finally {
			setLoading(false);
		}
	};

	const deleteProduct = async (productId) => {
		try {
			setLoading(true);
			setError(null);

			const response = await queueApiCall(
				() => productsAPI.deleteProduct(productId),
				200,
				4
			);

			if (response.success) {
				setProducts((prev) =>
					prev.filter((prod) => prod.id !== productId && prod._id !== productId)
				);

				setTopProducts((prev) =>
					prev.filter((prod) => prod.id !== productId && prod._id !== productId)
				);

				addNotification({
					type: 'success',
					message: 'Product deleted successfully',
					duration: 3000,
				});
				return true;
			}
			throw new Error(response.message || 'Failed to delete product');
		} catch (error) {
			console.error('Failed to delete product:', error);
			setError(error.message);
			throw error;
		} finally {
			setLoading(false);
		}
	};

	// Message Functions
	const sendMessage = async (messageData) => {
		try {
			const response = await queueApiCall(
				() => messagesAPI.sendMessage(messageData),
				100,
				4
			);
			return response;
		} catch (error) {
			console.error('Send message error:', error);
			throw error;
		}
	};

	const getUserMessages = async (page = 1, limit = 10) => {
		try {
			const response = await queueApiCall(
				() => messagesAPI.getUserMessages(page, limit),
				100,
				2
			);
			return response;
		} catch (error) {
			console.error('Get user messages error:', error);
			throw error;
		}
	};

	const getVendorMessages = async (page = 1, limit = 10, status = null) => {
		try {
			const response = await queueApiCall(
				() => messagesAPI.getVendorMessages(page, limit, status),
				100,
				3
			);
			return response;
		} catch (error) {
			console.error('Get vendor messages error:', error);
			throw error;
		}
	};

	const markMessageAsRead = async (messageId) => {
		try {
			const response = await queueApiCall(
				() => messagesAPI.markMessageAsRead(messageId),
				100,
				3
			);

			if (response.success) {
				setMessages((prev) =>
					prev.map((msg) =>
						msg.id === messageId || msg._id === messageId
							? { ...msg, status: 'read' }
							: msg
					)
				);
				setUnreadMessageCount((prev) => Math.max(prev - 1, 0));
			}
			return response;
		} catch (error) {
			console.error('Mark message as read error:', error);
			throw error;
		}
	};

	const replyToMessage = async (messageId, replyText) => {
		try {
			const response = await queueApiCall(
				() => messagesAPI.replyToMessage(messageId, replyText),
				200,
				4
			);

			if (response.success) {
				setMessages((prev) =>
					prev.map((msg) =>
						msg.id === messageId || msg._id === messageId
							? { ...msg, status: 'replied', reply: replyText }
							: msg
					)
				);

				addNotification({
					type: 'success',
					message: 'Reply sent successfully',
					duration: 3000,
				});
			}
			return response;
		} catch (error) {
			console.error('Reply to message error:', error);
			setError(error.message);
			throw error;
		}
	};

	// Review Functions
	const createReview = async (reviewData, images = null) => {
		try {
			const response = await queueApiCall(
				() => reviewsAPI.createReview(reviewData, images),
				200,
				3
			);
			return response;
		} catch (error) {
			console.error('Create review error:', error);
			throw error;
		}
	};

	const getVendorReviews = async (vendorId, page = 1, limit = 10) => {
		try {
			const response = await queueApiCall(
				() => reviewsAPI.getVendorReviews(vendorId, page, limit),
				100,
				2
			);
			return response;
		} catch (error) {
			console.error('Get vendor reviews error:', error);
			throw error;
		}
	};

	const getUserReviews = async () => {
		try {
			const response = await queueApiCall(
				() => reviewsAPI.getUserReviews(),
				100,
				2
			);
			return response;
		} catch (error) {
			console.error('Get user reviews error:', error);
			throw error;
		}
	};

	const respondToReview = async (reviewId, responseText) => {
		try {
			const response = await queueApiCall(
				() => reviewsAPI.respondToReview(reviewId, responseText),
				200,
				3
			);

			if (response.success) {
				setReviews((prev) =>
					prev.map((review) =>
						review.id === reviewId || review._id === reviewId
							? { ...review, response: responseText }
							: review
					)
				);

				addNotification({
					type: 'success',
					message: 'Response submitted successfully',
					duration: 3000,
				});
			}
			return response;
		} catch (error) {
			console.error('Respond to review error:', error);
			setError(error.message);
			throw error;
		}
	};

	// Dashboard Functions
	const refreshDashboard = async () => {
		try {
			const response = await queueApiCall(
				() => dashboardAPI.getVendorDashboard(),
				200,
				2
			);

			if (response.success && response.data) {
				setDashboardStats(response.data);
			}
		} catch (error) {
			console.error('Failed to refresh dashboard:', error);
		}
	};

	const getAnalytics = async (period = 'month') => {
		try {
			const response = await queueApiCall(
				() => vendorsAPI.getMyAnalytics(period),
				200,
				1
			);

			if (response.success && response.data) {
				setAnalytics(response.data);
				return response.data;
			}
		} catch (error) {
			console.error('Failed to get analytics:', error);
		}
	};

	// Vendor Functions
	const getAllVendors = async (filters = {}) => {
		try {
			const response = await queueApiCall(
				() => vendorsAPI.getAllVendors(filters),
				100,
				2
			);
			return response;
		} catch (error) {
			console.error('Get all vendors error:', error);
			throw error;
		}
	};

	const getVendorById = async (id) => {
		try {
			const response = await queueApiCall(
				() => vendorsAPI.getVendorById(id),
				100,
				3
			);
			return response;
		} catch (error) {
			console.error('Get vendor by ID error:', error);
			throw error;
		}
	};

	const updateVendorProfile = async (profileData, images = {}) => {
		try {
			setLoading(true);
			setError(null);

			const response = await queueApiCall(
				() => vendorsAPI.updateMyProfile(profileData, images),
				100,
				4
			);

			if (response.success && response.data?.vendor) {
				setVendor(response.data.vendor);
				vendorUtils.cacheVendorData(response.data.vendor);
				addNotification({
					type: 'success',
					message: 'Profile updated successfully',
					duration: 3000,
				});
				return response.data.vendor;
			}
			throw new Error(response.message || 'Failed to update profile');
		} catch (error) {
			console.error('Failed to update vendor profile:', error);
			setError(error.message);
			throw error;
		} finally {
			setLoading(false);
		}
	};

	const searchVendors = async (searchParams) => {
		try {
			const response = await queueApiCall(
				() => vendorsAPI.searchVendors(searchParams),
				100,
				2
			);
			return response;
		} catch (error) {
			console.error('Search vendors error:', error);
			throw error;
		}
	};

	// ====================== UTILITY FUNCTIONS ======================

	const refreshData = async () => {
		await initializeVendorDataBackground();
	};

	const refreshCategories = async () => {
		try {
			const response = await queueApiCall(
				() => categoryAPI.getMyCategories(),
				100,
				3
			);
			if (response.success && response.data) {
				setCategories(Array.isArray(response.data) ? response.data : []);
			}

			// Also refresh enhanced category data for AddCategory
			await loadEnhancedCategoryData();
		} catch (error) {
			console.error('Failed to refresh categories:', error);
		}
	};

	const clearError = () => {
		setError(null);
	};

	const removeNotification = (id) => {
		setNotifications((prev) => prev.filter((n) => n.id !== id));
	};

	const toggleSidebar = () => {
		setSidebarOpen((prev) => !prev);
	};

	// ====================== COMPUTED VALUES ======================

	const computedStats = {
		totalProducts: products.length,
		totalCategories: categories.length,
		platformCategoriesCount: platformCategories.length,
		vendorCategoriesCount: vendorCategories.length,
		selectedCategoriesCount: selectedCategories.length,
		totalReviews: reviews.length,
		totalMessages: messages.length,
		unreadMessages: unreadMessageCount,
		averageRating:
			reviews.length > 0
				? (
						reviews.reduce((sum, review) => sum + review.rating, 0) /
						reviews.length
				  ).toFixed(1)
				: '0.0',
		activeProducts: products.filter((p) => p.isActive !== false).length,
		inactiveProducts: products.filter((p) => p.isActive === false).length,
		activeCategories: categories.filter((c) => c.isActive !== false).length,
		inactiveCategories: categories.filter((c) => c.isActive === false).length,
		pendingReviews: reviews.filter((r) => r.status === 'pending').length,
		approvedReviews: reviews.filter((r) => r.status === 'approved').length,
	};

	// ====================== INITIALIZATION ======================

	useEffect(() => {
		initializeApp();

		const handleStorageChange = (e) => {
			if (e.key === 'token' && !e.newValue) {
				handleLogout();
			}
		};

		window.addEventListener('storage', handleStorageChange);
		return () => window.removeEventListener('storage', handleStorageChange);
	}, [initializeApp]);

	// ====================== CONTEXT VALUE ======================

	const contextValue = {
		// Core Data
		vendor,
		categories,
		products,
		reviews,
		messages,
		topProducts,
		dashboardStats,
		analytics,

		// Enhanced category arrays for AddCategory
		platformCategories,
		selectedCategories,
		vendorCategories,
		availableCategories,

		// Authentication State
		isAuthenticated,
		user,
		sessionChecked,

		// UI State
		loading,
		error,
		dataLoaded,
		sidebarOpen,
		notifications,
		unreadMessageCount,

		// Computed Stats
		stats: computedStats,

		// Authentication Functions
		login: handleLogin,
		register: handleRegister,
		logout: handleLogout,
		checkAuthentication: debouncedAuthCheck,
		getCurrentUser: authAPI.getCurrentUser,
		isAuthenticatedCheck: authAPI.isAuthenticated,

		// Enhanced Category Functions for AddCategory
		updateSelectedCategories,
		addVendorCategory,
		loadEnhancedCategoryData,

		// Core Category Functions
		getAllCategories,
		getCategoryById,
		addCategory,
		updateCategory,
		deleteCategory,
		refreshCategories,

		// Product Functions
		getAllProducts,
		getProductById,
		addProduct,
		updateProduct,
		deleteProduct,

		// Message Functions
		sendMessage,
		getUserMessages,
		getVendorMessages,
		markMessageAsRead,
		replyToMessage,

		// Review Functions
		createReview,
		getVendorReviews,
		getUserReviews,
		respondToReview,

		// Dashboard Functions
		refreshDashboard,
		getAnalytics,

		// Vendor Functions
		getAllVendors,
		getVendorById,
		updateVendorProfile,
		searchVendors,

		// Utility Functions
		refreshData,
		clearError,
		addNotification,
		removeNotification,
		toggleSidebar,

		// Helper Functions from vendorUtils
		formatCurrency: vendorUtils.formatCurrency,
		formatDate: vendorUtils.formatDate,
		generateId: vendorUtils.generateId,
		debounce: vendorUtils.debounce,
		throttle: vendorUtils.throttle,
		cacheVendorData: vendorUtils.cacheVendorData,
		getCachedVendorData: vendorUtils.getCachedVendorData,
		clearVendorCache: vendorUtils.clearVendorCache,
	};

	return (
		<VendorContext.Provider value={contextValue}>
			{children}
		</VendorContext.Provider>
	);
};

export default VendorProvider;
