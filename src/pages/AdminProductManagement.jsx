import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox'; // ✅ ADD THIS
import { Video as VideoIcon } from 'lucide-react';

import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
	AlertCircle,
	Calendar,
	CheckCircle,
	DollarSign,
	Edit,
	Eye,
	Filter,
	Image as ImageIcon,
	Package,
	Plus,
	RefreshCw,
	Search,
	Tag,
	Trash2,
	Upload,
	Users,
	X,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import {
	useAdminCreateProductMutation,
	useAdminDeleteProductMutation,
	useAdminGetAllProductsQuery,
	useAdminGetCategoriesWithVendorQuery,
	useAdminUpdateProductMutation,
	useGetAllTagsQuery,
	useGetAllVendorsQuery,
} from '../store/api';

const AdminProductManagement = () => {
	const { isAuthenticated, admin } = useSelector((state) => state.auth);
	// FRONTEND-ONLY: Store all products and do filtering locally
	const [allProducts, setAllProducts] = useState([]);
	const [filteredProducts, setFilteredProducts] = useState([]);
	const [vendorProductCounts, setVendorProductCounts] = useState({});
	const [categoryProductCounts, setCategoryProductCounts] = useState({});
	// Filter states
	const [searchProduct, setSearchProduct] = useState('');
	const [filterVendor, setFilterVendor] = useState('all');
	const [filterCategory, setFilterCategory] = useState('all');
	const [debouncedSearch, setDebouncedSearch] = useState('');
	// Dialog states
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [isViewModalOpen, setIsViewModalOpen] = useState(false);
	const [isEditMode, setIsEditMode] = useState(false);
	const [editingProduct, setEditingProduct] = useState(null);
	const [viewingProduct, setViewingProduct] = useState(null);
	const [notification, setNotification] = useState(null);
	const [selectedImage, setSelectedImage] = useState(null);
	const [imagePreview, setImagePreview] = useState(null);
	const [galleryItems, setGalleryItems] = useState([]);


	// Form data
	const [productData, setProductData] = useState({
		name: '',
		vendorId: '',
		category: '',
		shortDescription: '',
		fullDescription: '',
		priceRange: { min: '', max: '', currency: 'INR' },
		consultationFee: '',
		features: [''],
		tags: [], // ✅ CHANGED: Now array of selected tag strings
		status: 'active',
		customizablePackages: false,
	});

	// ✅ FIXED: Image URL processing function
	const getImageUrl = (imagePath) => {
		if (!imagePath) return null;

		// If it's already a full URL, return as is
		if (imagePath.startsWith('http')) {
			return imagePath;
		}

		// If it's a partial Cloudinary path, convert to full URL
		if (imagePath.startsWith('products/')) {
			return `https://res.cloudinary.com/dbpjwgvst/image/upload/${imagePath}`;
		}

		// Fallback: assume it's a Cloudinary public ID
		return `https://res.cloudinary.com/dbpjwgvst/image/upload/${imagePath}`;
	};

	// Debounced search
	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedSearch(searchProduct);
		}, 300);
		return () => clearTimeout(timer);
	}, [searchProduct]);

	// FRONTEND-ONLY: Load ALL products at once
	const {
		data: productsRes,
		refetch: refetchProducts,
		isLoading: productsLoading,
		error: productsError,
	} = useAdminGetAllProductsQuery({
		page: 1,
		limit: 1000, // ✅ INCREASED: Get more products
	});

	const { data: vendorsRes, isLoading: vendorsLoading } =
		useGetAllVendorsQuery();
	const { data: categoriesRes } = useAdminGetCategoriesWithVendorQuery();

	// ✅ ADD: Fetch all tags
	const { data: tagsRes, isLoading: tagsLoading } = useGetAllTagsQuery();

	// Mutations
	const [createProduct] = useAdminCreateProductMutation();
	const [updateProduct] = useAdminUpdateProductMutation();
	const [deleteProduct] = useAdminDeleteProductMutation();

	// Process data
	const vendors = useMemo(() => {
		if (vendorsRes?.data?.vendors) return vendorsRes.data.vendors;
		if (vendorsRes?.vendors) return vendorsRes.vendors;
		if (vendorsRes?.data && Array.isArray(vendorsRes.data))
			return vendorsRes.data;
		if (Array.isArray(vendorsRes)) return vendorsRes;
		return [];
	}, [vendorsRes]);

	const categories = useMemo(() => categoriesRes?.data || [], [categoriesRes]);

	// ✅ FIXED: Only platform categories
	const filterCategories = useMemo(
		() => categories.filter((cat) => cat.categoryType === 'platform'),
		[categories]
	);

	// ✅ ADD: Process tags from API
	const availableTags = useMemo(() => {
		if (tagsRes?.data?.tags) {
			return tagsRes.data.tags.map((tag) => ({
				name: tag.name,
				productCount: tag.productCount || 0,
				vendorCount: tag.vendorCount || 0,
			}));
		}
		return [];
	}, [tagsRes]);

	// ✅ FIXED: Filter products to only show platform category products
	const platformCategoryTitles = useMemo(
		() => filterCategories.map((cat) => cat.title),
		[filterCategories]
	);

	// Calculate vendor product counts (only for platform category products)
	const calculateVendorCounts = useMemo(() => {
		const counts = {};

		vendors.forEach((vendor) => {
			counts[vendor._id] = {
				name: vendor.name,
				count: 0,
			};
		});

		// ✅ FIXED: Only count products in platform categories
		allProducts.forEach((product) => {
			// Only count if product belongs to a platform category
			if (platformCategoryTitles.includes(product.category)) {
				if (product.vendorId && counts[product.vendorId]) {
					counts[product.vendorId].count++;
				} else if (product.vendorName) {
					const vendor = vendors.find((v) => v.name === product.vendorName);
					if (vendor && counts[vendor._id]) {
						counts[vendor._id].count++;
					}
				}
			}
		});

		return counts;
	}, [allProducts, vendors, platformCategoryTitles]);

	// Calculate category product counts (only platform categories)
	const calculateCategoryCounts = useMemo(() => {
		const counts = {};

		filterCategories.forEach((category) => {
			counts[category.title] = {
				name: category.title,
				count: 0,
			};
		});

		// ✅ FIXED: Only count products in platform categories
		allProducts.forEach((product) => {
			if (product.category && counts[product.category]) {
				counts[product.category].count++;
			}
		});

		return counts;
	}, [allProducts, filterCategories]);

	// ✅ FIXED: Filter products locally (only platform category products)
	useEffect(() => {
		// ✅ CRITICAL: First filter to only include platform category products
		let filtered = allProducts.filter((product) =>
			platformCategoryTitles.includes(product.category)
		);

		if (debouncedSearch.trim()) {
			const searchLower = debouncedSearch.toLowerCase();
			filtered = filtered.filter(
				(product) =>
					product.name.toLowerCase().includes(searchLower) ||
					product.shortDescription?.toLowerCase().includes(searchLower) ||
					product.category.toLowerCase().includes(searchLower) ||
					product.vendorName?.toLowerCase().includes(searchLower)
			);
		}

		if (filterVendor !== 'all') {
			filtered = filtered.filter((product) => {
				if (product.vendorId === filterVendor) return true;
				const selectedVendor = vendors.find((v) => v._id === filterVendor);
				if (selectedVendor && product.vendorName === selectedVendor.name)
					return true;
				return false;
			});
		}

		if (filterCategory !== 'all') {
			filtered = filtered.filter(
				(product) => product.category === filterCategory
			);
		}

		setFilteredProducts(filtered);
	}, [
		allProducts,
		debouncedSearch,
		filterVendor,
		filterCategory,
		vendors,
		platformCategoryTitles,
	]);

	// Load products when API data arrives
	useEffect(() => {
		if (productsRes?.data) {
			const products = productsRes.data.products || [];
			setAllProducts(products);
		}
	}, [productsRes]);

	// Update counts when data changes
	useEffect(() => {
		setVendorProductCounts(calculateVendorCounts);
		setCategoryProductCounts(calculateCategoryCounts);
	}, [calculateVendorCounts, calculateCategoryCounts]);

	// Get vendor name from product
	const getVendorName = (product) => {
		if (product.vendorName) {
			return product.vendorName;
		}

		if (product.vendorId && vendors.length > 0) {
			const vendor = vendors.find((v) => v._id === product.vendorId);
			if (vendor) return vendor.name;
		}

		return 'Unknown Vendor';
	};

	// Filter change handlers
	const handleFilterChange = (filterType, value) => {
		switch (filterType) {
			case 'vendor':
				setFilterVendor(value);
				break;
			case 'category':
				setFilterCategory(value);
				break;
			case 'search':
				setSearchProduct(value);
				break;
		}
	};

	// Clear all filters
	const clearFilters = () => {
		setSearchProduct('');
		setFilterVendor('all');
		setFilterCategory('all');
	};

	// Notification helper
	const addNotification = (notif) => {
		setNotification(notif);
		setTimeout(() => setNotification(null), notif.duration || 3000);
	};

	// ✅ FIXED: Image upload handler
	const handleImageUpload = (e) => {
		const file = e.target.files[0];
		if (file) {
			if (file.size > 5 * 1024 * 1024) {
				addNotification({
					type: 'error',
					message: 'Image file too large. Maximum size is 5MB.',
					duration: 5000,
				});
				return;
			}
			if (!file.type.startsWith('image/')) {
				addNotification({
					type: 'error',
					message: 'Please select a valid image file.',
					duration: 5000,
				});
				return;
			}
			setSelectedImage(file);
			const reader = new FileReader();
			reader.onload = (e) => {
				setImagePreview(e.target.result);
			};
			reader.readAsDataURL(file);
		}
	};

	// Form handlers
	const handleInputChange = (field, value) => {
		if (field.includes('.')) {
			const [parent, child] = field.split('.');
			setProductData((prev) => ({
				...prev,
				[parent]: { ...prev[parent], [child]: value },
			}));
		} else {
			setProductData((prev) => ({ ...prev, [field]: value }));
		}
	};

	const handleArrayChange = (field, index, value) => {
		setProductData((prev) => ({
			...prev,
			[field]: prev[field].map((item, i) => (i === index ? value : item)),
		}));
	};

	const addArrayItem = (field) => {
		setProductData((prev) => ({
			...prev,
			[field]: [...prev[field], ''],
		}));
	};

	const removeArrayItem = (field, index) => {
		if (productData[field].length > 1) {
			setProductData((prev) => ({
				...prev,
				[field]: prev[field].filter((_, i) => i !== index),
			}));
		}
	};

	// ✅ ADD: Tag selection handlers
	const handleTagToggle = (tagName) => {
		setProductData((prev) => ({
			...prev,
			tags: prev.tags.includes(tagName)
				? prev.tags.filter((t) => t !== tagName)
				: [...prev.tags, tagName],
		}));
	};

	// ✅ FIXED: Product submission with proper FormData
	const handleProductSubmit = async () => {
		if (
			!productData.name.trim() ||
			!productData.vendorId ||
			!productData.category
		) {
			addNotification({
				type: 'error',
				message: 'Please fill in all required fields',
				duration: 5000,
			});
			return;
		}

		try {
			const formData = new FormData();

			// ✅ FIXED: Add all required fields to FormData
			formData.append('name', productData.name);
			formData.append('vendorId', productData.vendorId);
			formData.append('category', productData.category);
			formData.append('shortDescription', productData.shortDescription || '');
			formData.append('fullDescription', productData.fullDescription || '');
			formData.append('status', productData.status);
			formData.append(
				'customizablePackages',
				productData.customizablePackages.toString()
			);

			// Handle price range
			if (productData.priceRange.min)
				formData.append('priceRange.min', productData.priceRange.min);
			if (productData.priceRange.max)
				formData.append('priceRange.max', productData.priceRange.max);
			formData.append(
				'priceRange.currency',
				productData.priceRange.currency || 'INR'
			);

			// Handle consultation fee
			if (productData.consultationFee)
				formData.append('consultationFee', productData.consultationFee);

			// Handle features array
			const validFeatures = productData.features.filter((f) => f.trim());
			validFeatures.forEach((feature, index) => {
				formData.append(`features[${index}]`, feature);
			});

			// ✅ FIXED: Handle tags array
			const validTags = productData.tags.filter((t) => t.trim());
			validTags.forEach((tag, index) => {
				formData.append(`tags[${index}]`, tag);
			});

			// ✅ FIXED: Handle image upload
			if (selectedImage) {
				formData.append('thumbnail', selectedImage); // ✅ Use 'thumbnail' not 'image'
			}

			if (isEditMode && editingProduct) {
				await updateProduct({
					productId: editingProduct._id,
					formData,
				}).unwrap();
				addNotification({
					type: 'success',
					message: 'Product updated successfully',
					duration: 3000,
				});
			} else {
				// ✅ FIXED: Use proper structure for create
				await createProduct({
					productData,
					images: { thumbnail: selectedImage },
				}).unwrap();

				addNotification({
					type: 'success',
					message: 'Product created successfully',
					duration: 3000,
				});
			}

			resetForm();
			setIsDialogOpen(false);
			refetchProducts();
		} catch (error) {
			console.error('Product submit error:', error);
			addNotification({
				type: 'error',
				message: error.data?.message || 'Failed to save product',
				duration: 5000,
			});
		}
	};

	// Delete product
	const handleDeleteProduct = async (productId) => {
		if (!window.confirm('Are you sure you want to delete this product?'))
			return;

		try {
			await deleteProduct(productId).unwrap();
			addNotification({
				type: 'success',
				message: 'Product deleted successfully',
				duration: 3000,
			});
			refetchProducts();
		} catch (error) {
			addNotification({
				type: 'error',
				message: error.data?.message || 'Failed to delete product',
				duration: 5000,
			});
		}
	};

	// ✅ FIXED: Edit product with proper data mapping
	const handleEditProduct = (product) => {
		setEditingProduct(product);
		setIsEditMode(true);
		setProductData({
			name: product.name || '',
			vendorId: product.vendorId || '',
			category: product.category || '',
			shortDescription: product.shortDescription || '',
			fullDescription: product.fullDescription || '',
			priceRange: product.priceRange || { min: '', max: '', currency: 'INR' },
			consultationFee: product.consultationFee?.toString() || '',
			features:
				product.features && product.features.length > 0
					? product.features
					: [''],
			tags: product.tags || [], // ✅ FIXED: Handle tags properly
			status: product.status || 'active',
			customizablePackages: product.customizablePackages || false,
		});

		// ✅ FIXED: Handle existing product image
		if (product.thumbnailImage) {
			setImagePreview(getImageUrl(product.thumbnailImage));
		} else {
			setImagePreview(null);
		}
		setSelectedImage(null); // Clear selected image for edit
		setIsDialogOpen(true);
	};

	// View product
	const handleViewProduct = (product) => {
		setViewingProduct(product);
		setIsViewModalOpen(true);
	};

	// Reset form
	const resetForm = () => {
		setProductData({
			name: '',
			vendorId: '',
			category: '',
			shortDescription: '',
			fullDescription: '',
			priceRange: { min: '', max: '', currency: 'INR' },
			consultationFee: '',
			features: [''],
			tags: [], // ✅ FIXED: Reset tags
			status: 'active',
			customizablePackages: false,
		});
		setSelectedImage(null);
		setImagePreview(null);
		setIsEditMode(false);
		setEditingProduct(null);
	};

	// Format currency
	const formatCurrency = (amount) => {
		if (!amount) return '₹0';
		return new Intl.NumberFormat('en-IN', {
			style: 'currency',
			currency: 'INR',
			minimumFractionDigits: 0,
		}).format(amount);
	};

	// ✅ FIXED: Calculate platform category products count
	const platformCategoryProductsCount = useMemo(() => {
		return allProducts.filter((product) =>
			platformCategoryTitles.includes(product.category)
		).length;
	}, [allProducts, platformCategoryTitles]);

	// Authentication check
	if (!isAuthenticated || !admin) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<Card className="w-full max-w-md">
					<CardHeader>
						<CardTitle className="text-center text-red-600">
							Access Denied
						</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-center text-gray-600">
							Please log in as an admin to access this page
						</p>
					</CardContent>
				</Card>
			</div>
		);
	}

	if (productsLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-center">
					<RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
					<p>Loading platform category products...</p>
				</div>
			</div>
		);
	}



	// Handle gallery image upload
const handleGalleryImageUpload = (e) => {
  const files = Array.from(e.target.files);
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setGalleryItems(prev => [...prev, {
        file,
        preview: e.target.result,
        type: 'image'
      }]);
    };
    reader.readAsDataURL(file);
  });
};

// Handle gallery video upload
const handleGalleryVideoUpload = (e) => {
  const files = Array.from(e.target.files);
  files.forEach(file => {
    const preview = URL.createObjectURL(file);
    setGalleryItems(prev => [...prev, {
      file,
      preview,
      type: 'video'
    }]);
  });
};

// Remove gallery item
const removeGalleryItem = (index) => {
  setGalleryItems(prev => prev.filter((_, i) => i !== index));
};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex justify-between items-center">
				<div>
					<h1 className="text-3xl font-bold">Platform Products Management</h1>
					<p className="text-gray-600">
						{/* ✅ FIXED: Show only platform category products count */}
						Manage products in platform categories (
						{platformCategoryProductsCount} platform category products of{' '}
						{allProducts.length} total)
					</p>
				</div>
				<Button
					onClick={() => setIsDialogOpen(true)}
					className="bg-blue-600 hover:bg-blue-700">
					<Plus className="h-4 w-4 mr-2" />
					Add New Product
				</Button>
			</div>

			{/* Error Display */}
			{productsError && (
				<div className="p-4 rounded-md border-l-4 bg-red-50 border-red-400 text-red-700">
					<div className="flex items-center">
						<AlertCircle className="h-5 w-5 mr-3" />
						Error loading products: {productsError.message || 'Unknown error'}
					</div>
				</div>
			)}

			{/* ✅ UPDATED: Debug Info for platform categories */}
			{/* <div className="p-4 bg-gray-100 rounded-md text-sm">
				<strong>Platform Category Filter Debug:</strong>
				<br />
				Total Products: {allProducts.length} | Platform Category Products:{' '}
				{platformCategoryProductsCount} | Filtered Products:{' '}
				{filteredProducts.length}
				<br />
				<strong>Platform Categories:</strong>{' '}
				{platformCategoryTitles.join(', ')}
				<br />
				<strong>Active Filters:</strong> Search: "{debouncedSearch}", Vendor: "
				{filterVendor}", Category: "{filterCategory}"
			</div> */}

			{/* Notification */}
			{notification && (
				<div
					className={`p-4 rounded-md border-l-4 ${notification.type === 'success'
						? 'bg-green-50 border-green-400 text-green-700'
						: 'bg-red-50 border-red-400 text-red-700'
						}`}>
					<div className="flex items-center">
						{notification.type === 'success' ? (
							<CheckCircle className="h-5 w-5 mr-3" />
						) : (
							<AlertCircle className="h-5 w-5 mr-3" />
						)}
						{notification.message}
					</div>
				</div>
			)}

			{/* ✅ FIXED: Stats Cards for platform category products */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				<Card>
					<CardContent className="p-6">
						<div className="text-2xl font-bold text-blue-600">
							{platformCategoryProductsCount}
						</div>
						<p className="text-sm text-gray-600">Platform Category Products</p>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-6">
						<div className="text-2xl font-bold text-green-600">
							{filteredProducts.length}
						</div>
						<p className="text-sm text-gray-600">Filtered Results</p>
					</CardContent>
				</Card>
			</div>

			{/* Search and Filters */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Filter className="h-5 w-5" />
						Search & Filters
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
						{/* Search */}
						<div className="relative">
							<Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
							<Input
								placeholder="Search products..."
								value={searchProduct}
								onChange={(e) => handleFilterChange('search', e.target.value)}
								className="pl-10"
							/>
						</div>

						{/* Vendor Filter with Product Counts */}
						<div>
							<Select
								value={filterVendor}
								onValueChange={(value) => handleFilterChange('vendor', value)}
								disabled={vendorsLoading}>
								<SelectTrigger
									className={
										filterVendor !== 'all' ? 'border-blue-500 bg-blue-50' : ''
									}>
									<SelectValue
										placeholder={
											vendorsLoading ? 'Loading vendors...' : 'Filter by vendor'
										}
									/>
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">
										<div className="flex items-center gap-2">
											<Users className="h-4 w-4" />
											All Vendors ({platformCategoryProductsCount} products)
										</div>
									</SelectItem>
									{vendors.map((vendor) => (
										<SelectItem key={vendor._id} value={vendor._id}>
											<div className="flex items-center gap-2 justify-between w-full">
												<div className="flex items-center gap-2">
													<div className="w-2 h-2 bg-blue-500 rounded-full"></div>
													{vendor.name}
												</div>
												<span className="ml-auto text-xs text-gray-500">
													({vendorProductCounts[vendor._id]?.count || 0}{' '}
													products)
												</span>
											</div>
										</SelectItem>
									))}
								</SelectContent>
							</Select>
							{filterVendor !== 'all' && (
								<p className="text-xs text-blue-600 mt-1">
									Showing {filteredProducts.length} platform category products
									from: {vendorProductCounts[filterVendor]?.name}
								</p>
							)}
						</div>

						{/* Category Filter with Product Counts */}
						<div>
							<Select
								value={filterCategory}
								onValueChange={(value) =>
									handleFilterChange('category', value)
								}>
								<SelectTrigger
									className={
										filterCategory !== 'all'
											? 'border-green-500 bg-green-50'
											: ''
									}>
									<SelectValue placeholder="Filter by platform category" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">
										<div className="flex items-center gap-2">
											<Tag className="h-4 w-4" />
											All Platform Categories ({
												platformCategoryProductsCount
											}{' '}
											products)
										</div>
									</SelectItem>
									{filterCategories.map((category) => (
										<SelectItem key={category._id} value={category.title}>
											<div className="flex items-center gap-2 justify-between w-full">
												<div className="flex items-center gap-2">
													<div className="w-2 h-2 bg-green-500 rounded-full"></div>
													{category.title}
												</div>
												<span className="ml-auto text-xs text-gray-500">
													({categoryProductCounts[category.title]?.count || 0}{' '}
													products)
												</span>
											</div>
										</SelectItem>
									))}
								</SelectContent>
							</Select>
							{filterCategory !== 'all' && (
								<p className="text-xs text-green-600 mt-1">
									Showing {filteredProducts.length} products in:{' '}
									{filterCategory}
								</p>
							)}
						</div>

						{/* Clear Filters */}
						<Button variant="outline" onClick={clearFilters} className="w-full">
							<X className="h-4 w-4 mr-2" />
							Clear Filters
						</Button>
					</div>
				</CardContent>
			</Card>

			{/* Products List */}
			<Card>
				<CardHeader>
					<CardTitle>
						Platform Category Products ({filteredProducts.length} of{' '}
						{platformCategoryProductsCount})
						{filterVendor !== 'all' && (
							<span className="text-sm font-normal text-blue-600 ml-2">
								- {vendorProductCounts[filterVendor]?.name} (
								{vendorProductCounts[filterVendor]?.count} total)
							</span>
						)}
						{filterCategory !== 'all' && (
							<span className="text-sm font-normal text-green-600 ml-2">
								- {filterCategory} (
								{categoryProductCounts[filterCategory]?.count} total)
							</span>
						)}
					</CardTitle>
				</CardHeader>
				<CardContent>
					{filteredProducts.length === 0 ? (
						<div className="text-center py-8">
							<Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
							<h3 className="text-lg font-medium text-gray-900 mb-2">
								No platform category products found
							</h3>
							<p className="text-gray-500">
								{filterVendor !== 'all'
									? `No platform category products found for vendor: ${vendorProductCounts[filterVendor]?.name ||
									'Selected vendor'
									}`
									: filterCategory !== 'all'
										? `No products found in platform category: ${filterCategory}`
										: searchProduct
											? 'Try adjusting your search criteria'
											: 'No products in platform categories have been created yet'}
							</p>
							{(filterVendor !== 'all' || filterCategory !== 'all') && (
								<Button
									variant="outline"
									onClick={clearFilters}
									className="mt-2">
									Clear all filters
								</Button>
							)}
						</div>
					) : (
						<div className="space-y-4">
							{filteredProducts.map((product) => (
								<div
									key={product._id}
									className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
									{/* Product Card with Working Images */}
									<div className="flex gap-4">
										{/* Product Image */}
										<div className="w-20 h-20 flex-shrink-0">
											{product.thumbnailImage ? (
												<img
													src={getImageUrl(product.thumbnailImage)}
													alt={product.name}
													className="w-full h-full object-cover rounded-lg border"
													onError={(e) => {
														console.error(
															'Image load error for:',
															product.name,
															getImageUrl(product.thumbnailImage)
														);
														e.target.style.display = 'none';
													}}
												/>
											) : (
												<div className="w-full h-full bg-gray-200 rounded-lg flex items-center justify-center">
													<ImageIcon className="h-8 w-8 text-gray-400" />
												</div>
											)}
										</div>

										{/* Product Content */}
										<div className="flex-1">
											{/* Vendor Header */}
											<div className="flex items-center justify-between mb-2">
												<div className="flex items-center gap-2">
													<div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
														<Users className="h-3 w-3 text-blue-600" />
													</div>
													<div>
														<span className="font-bold text-blue-700 text-xs">
															VENDOR
														</span>
														<p className="font-semibold text-gray-900 text-sm">
															{getVendorName(product)}
														</p>
													</div>
													{/* ✅ ADD: Platform category indicator */}
													<Badge
														variant="outline"
														className="bg-green-50 text-green-700 border-green-200">
														Platform Category
													</Badge>
												</div>
											</div>

											{/* Product Details */}
											<div className="flex justify-between items-start">
												<div className="flex-1">
													<h3 className="font-medium text-lg mb-1">
														{product.name}
													</h3>
													<p className="text-gray-600 mb-2">
														{product.shortDescription}
													</p>

													<div className="grid grid-cols-2 gap-4 text-sm text-gray-500">
														<div className="flex items-center gap-1">
															<Tag className="h-4 w-4" />
															<span>{product.category}</span>
														</div>
														<div className="flex items-center gap-1">
															<span>
																{formatCurrency(product.priceRange?.min)} -{' '}
																{formatCurrency(product.priceRange?.max)}
															</span>
														</div>
														<div className="flex items-center gap-1">
															<Calendar className="h-4 w-4" />
															<span>
																{new Date(
																	product.createdAt
																).toLocaleDateString()}
															</span>
														</div>
														<div className="flex items-center gap-1">
															<Package className="h-4 w-4" />
															<span>Rating: {product.rating || 'N/A'}</span>
														</div>
													</div>
												</div>

												<div className="flex items-center gap-2 ml-4">
													<Button
														variant="outline"
														size="sm"
														onClick={() => handleViewProduct(product)}>
														<Eye className="h-4 w-4" />
													</Button>
													<Button
														variant="outline"
														size="sm"
														onClick={() => handleEditProduct(product)}>
														<Edit className="h-4 w-4" />
													</Button>
													<Button
														variant="outline"
														size="sm"
														onClick={() => handleDeleteProduct(product._id)}
														className="text-red-600 hover:text-red-700">
														<Trash2 className="h-4 w-4" />
													</Button>
												</div>
											</div>
										</div>
									</div>
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>

			{/* ✅ FIXED: Create/Edit Product Dialog with Tags and Image Upload */}
			<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
				<DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>
							{isEditMode ? 'Edit Product' : 'Add New Product'}
						</DialogTitle>
					</DialogHeader>
					<div className="space-y-6">
						{/* Basic Information */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<Label htmlFor="name">Product Name *</Label>
								<Input
									id="name"
									value={productData.name}
									onChange={(e) => handleInputChange('name', e.target.value)}
									placeholder="Enter product name"
								/>
							</div>
							<div>
								<Label htmlFor="vendor">Vendor *</Label>
								<Select
									value={productData.vendorId}
									onValueChange={(value) =>
										handleInputChange('vendorId', value)
									}>
									<SelectTrigger>
										<SelectValue placeholder="Select vendor" />
									</SelectTrigger>
									<SelectContent>
										{vendors.map((vendor) => (
											<SelectItem key={vendor._id} value={vendor._id}>
												{vendor.name} (
												{vendorProductCounts[vendor._id]?.count || 0} platform
												products)
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<Label htmlFor="category">Platform Category *</Label>
								<Select
									value={productData.category}
									onValueChange={(value) =>
										handleInputChange('category', value)
									}>
									<SelectTrigger>
										<SelectValue placeholder="Select platform category" />
									</SelectTrigger>
									<SelectContent>
										{filterCategories.map((category) => (
											<SelectItem key={category._id} value={category.title}>
												{category.title} (
												{categoryProductCounts[category.title]?.count || 0}{' '}
												products)
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="status">Status</Label>
								<Select
									value={productData.status}
									onValueChange={(value) => handleInputChange('status', value)}>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="active">Active</SelectItem>
										<SelectItem value="inactive">Inactive</SelectItem>
										<SelectItem value="draft">Draft</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>

						{/* Descriptions */}
						<div>
							<Label htmlFor="shortDescription">Short Description</Label>
							<Textarea
								id="shortDescription"
								value={productData.shortDescription}
								onChange={(e) =>
									handleInputChange('shortDescription', e.target.value)
								}
								placeholder="Brief description of the product"
								rows={2}
							/>
						</div>

						<div>
							<Label htmlFor="fullDescription">Full Description</Label>
							<Textarea
								id="fullDescription"
								value={productData.fullDescription}
								onChange={(e) =>
									handleInputChange('fullDescription', e.target.value)
								}
								placeholder="Detailed description of the product"
								rows={4}
							/>
						</div>

						{/* Price Range */}
						<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
							<div>
								<Label htmlFor="minPrice">Min Price (₹)</Label>
								<Input
									id="minPrice"
									type="number"
									value={productData.priceRange.min}
									onChange={(e) =>
										handleInputChange('priceRange.min', e.target.value)
									}
									placeholder="0"
								/>
							</div>
							<div>
								<Label htmlFor="maxPrice">Max Price (₹)</Label>
								<Input
									id="maxPrice"
									type="number"
									value={productData.priceRange.max}
									onChange={(e) =>
										handleInputChange('priceRange.max', e.target.value)
									}
									placeholder="0"
								/>
							</div>
							<div>
								<Label htmlFor="consultationFee">Consultation Fee (₹)</Label>
								<Input
									id="consultationFee"
									type="number"
									value={productData.consultationFee}
									onChange={(e) =>
										handleInputChange('consultationFee', e.target.value)
									}
									placeholder="0"
								/>
							</div>
						</div>

						{/* Features */}
						<div>
							<Label>Features</Label>
							{productData.features.map((feature, index) => (
								<div key={index} className="flex gap-2 mb-2">
									<Input
										value={feature}
										onChange={(e) =>
											handleArrayChange('features', index, e.target.value)
										}
										placeholder="Enter feature"
									/>
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={() => removeArrayItem('features', index)}
										disabled={productData.features.length === 1}>
										<X className="h-4 w-4" />
									</Button>
								</div>
							))}
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={() => addArrayItem('features')}>
								<Plus className="h-4 w-4 mr-2" />
								Add Feature
							</Button>
						</div>

						{/* ✅ FIXED: Tags Selection from Backend */}
						<div>
							<Label>
								Tags{' '}
								{tagsLoading && (
									<span className="text-sm text-gray-500">(Loading...)</span>
								)}
								<span className="text-sm text-gray-500 ml-2">
									({productData.tags.length} selected)
								</span>
							</Label>
							<div className="border rounded-lg p-4 max-h-48 overflow-y-auto">
								<div className="grid grid-cols-2 md:grid-cols-3 gap-2">
									{availableTags.map((tag) => (
										<div key={tag.name} className="flex items-center space-x-2">
											<Checkbox
												id={`tag-${tag.name}`}
												checked={productData.tags.includes(tag.name)}
												onCheckedChange={() => handleTagToggle(tag.name)}
											/>
											<Label
												htmlFor={`tag-${tag.name}`}
												className="text-sm cursor-pointer flex-1">
												{tag.name}
												<span className="text-xs text-gray-500 ml-1">
													({tag.productCount})
												</span>
											</Label>
										</div>
									))}
								</div>
								{availableTags.length === 0 && !tagsLoading && (
									<p className="text-gray-500 text-sm">No tags available</p>
								)}
							</div>
							{/* Selected Tags Display */}
							{productData.tags.length > 0 && (
								<div className="mt-2">
									<p className="text-sm text-gray-600 mb-2">Selected tags:</p>
									<div className="flex flex-wrap gap-2">
										{productData.tags.map((tag) => (
											<Badge
												key={tag}
												variant="secondary"
												className="cursor-pointer"
												onClick={() => handleTagToggle(tag)}>
												{tag} <X className="h-3 w-3 ml-1" />
											</Badge>
										))}
									</div>
								</div>
							)}
						</div>

						{/* ✅ FIXED: Image Upload */}
						{/* <div>
							<Label>Product Image</Label>
							<div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
								<div className="text-center">
									{imagePreview ? (
										<div className="relative">
											<img
												src={imagePreview}
												alt="Preview"
												className="max-h-64 mx-auto rounded-lg border"
											/>
											<Button
												type="button"
												variant="outline"
												size="sm"
												onClick={() => {
													setImagePreview(null);
													setSelectedImage(null);
												}}
												className="absolute top-2 right-2">
												<X className="h-4 w-4" />
											</Button>
										</div>
									) : (
										<div>
											<ImageIcon className="h-16 w-16 mx-auto text-gray-400 mb-4" />
											<p className="text-gray-600 mb-2">
												Click to upload or drag and drop
											</p>
											<p className="text-sm text-gray-400">
												PNG, JPG, GIF up to 5MB
											</p>
										</div>
									)}
									<Input
										type="file"
										accept="image/*"
										onChange={handleImageUpload}
										className="hidden"
										id="image-upload"
									/>
									<Label htmlFor="image-upload" className="cursor-pointer">
										<Button type="button" variant="outline" className="mt-4">
											<Upload className="h-4 w-4 mr-2" />
											{selectedImage ? 'Change Image' : 'Upload Image'}
										</Button>
									</Label>
									{selectedImage && (
										<p className="text-sm text-green-600 mt-2">
											New image selected: {selectedImage.name}
										</p>
									)}
								</div>
							</div>
						</div> */}
						{/* ✅ FIXED: Image Upload */}
						<div>
							<Label>Product Image</Label>
							<div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
								<div className="text-center">
									{imagePreview ? (
										<div className="relative">
											<img
												src={imagePreview}
												alt="Preview"
												className="max-h-64 mx-auto rounded-lg border"
											/>
											<Button
												type="button"
												variant="outline"
												size="sm"
												onClick={() => {
													setImagePreview(null);
													setSelectedImage(null);
												}}
												className="absolute top-2 right-2"
											>
												<X className="h-4 w-4" />
											</Button>
										</div>
									) : (
										<div>
											<ImageIcon className="h-16 w-16 mx-auto text-gray-400 mb-4" />
											<p className="text-gray-600 mb-2">
												Click to upload or drag and drop
											</p>
											<p className="text-sm text-gray-400">PNG, JPG, GIF up to 5MB</p>
										</div>
									)}

									{/* Hidden file input */}
									<Input
										type="file"
										accept="image/*"
										onChange={handleImageUpload}
										className="hidden"
										id="image-upload"
									/>

									{/* Upload button triggers file input manually */}
									<Button
										type="button"
										variant="outline"
										className="mt-4"
										onClick={() => {
											console.log("📸 Upload button clicked!");
											document.getElementById("image-upload").click();
										}}
									>
										<Upload className="h-4 w-4 mr-2" />
										{selectedImage ? "Change Image" : "Upload Image"}
									</Button>

									{selectedImage && (
										<p className="text-sm text-green-600 mt-2">
											New image selected: {selectedImage.name}
										</p>
									)}
								</div>
							</div>
						</div>


						   <div>
        <Label>Product Gallery</Label>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
          <div className="text-center mb-4">
            <p className="text-gray-600 mb-2">
              Add multiple images and videos to your product gallery
            </p>
            <div className="flex justify-center gap-4">
              {/* Image Upload Button */}
              <Button
                type="button"
                variant="outline"
                onClick={() => document.getElementById('gallery-image-upload').click()}
              >
                <Upload className="h-4 w-4 mr-2" />
                Add Images
              </Button>
              
              {/* Video Upload Button */}
              <Button
                type="button"
                variant="outline"
                onClick={() => document.getElementById('gallery-video-upload').click()}
              >
                <VideoIcon className="h-4 w-4 mr-2" />
                Add Videos
              </Button>
            </div>
            
            {/* Hidden file inputs */}
            <Input
              type="file"
              accept="image/*"
              multiple
              onChange={handleGalleryImageUpload}
              className="hidden"
              id="gallery-image-upload"
            />
            <Input
              type="file"
              accept="video/*"
              multiple
              onChange={handleGalleryVideoUpload}
              className="hidden"
              id="gallery-video-upload"
            />
          </div>
          
          {/* Gallery Preview */}
          {galleryItems?.length > 0 ? (
            <div className="grid grid-cols-3 gap-4 mt-4">
              {galleryItems.map((item, index) => (
                <div key={index} className="relative group">
                  {item.type === 'image' ? (
                    <img
                      src={item.preview}
                      alt={`Gallery item ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                  ) : (
                    <video className="w-full h-32 object-cover rounded-lg">
                      <source src={item.preview} type={item.file.type} />
                      Your browser does not support the video tag.
                    </video>
                  )}
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => removeGalleryItem(index)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">
              No gallery items added yet.
            </p>
          )}
        </div>
      </div>


						{/* Customizable Packages */}
						{/* <div className="flex items-center space-x-2">
							<Switch
								id="customizable"
								checked={productData.customizablePackages}
								onCheckedChange={(checked) =>
									handleInputChange('customizablePackages', checked)
								}
							/>
							<Label htmlFor="customizable">Customizable Packages</Label>
						</div> */}
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={() => setIsDialogOpen(false)}>
							Cancel
						</Button>
						<Button onClick={handleProductSubmit} disabled={tagsLoading}>
							{isEditMode ? 'Update Product' : 'Create Product'}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* View Product Dialog */}
			<Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
				<DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Product Details (Platform Category)</DialogTitle>
					</DialogHeader>
					{viewingProduct && (
						<div className="space-y-6">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								<div>
									{viewingProduct.thumbnailImage ? (
										<img
											src={getImageUrl(viewingProduct.thumbnailImage)}
											alt={viewingProduct.name}
											className="w-full h-64 object-cover rounded-lg"
											onError={(e) => {
												console.error(
													'View modal image error:',
													getImageUrl(viewingProduct.thumbnailImage)
												);
												e.target.style.display = 'none';
											}}
										/>
									) : (
										<div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
											<ImageIcon className="h-16 w-16 text-gray-400" />
											<span className="ml-2 text-gray-500">
												No image available
											</span>
										</div>
									)}
								</div>
								<div className="space-y-4">
									<div>
										<h3 className="font-semibold text-lg">
											{viewingProduct.name}
										</h3>
										<div className="flex items-center gap-2 mt-2">
											<Badge variant="default">{viewingProduct.status}</Badge>
											<Badge
												variant="outline"
												className="bg-green-50 text-green-700 border-green-200">
												Platform Category
											</Badge>
										</div>
									</div>
									<div className="grid grid-cols-2 gap-4 text-sm">
										<div>
											<span className="font-medium">Vendor:</span>
											<p>{getVendorName(viewingProduct)}</p>
										</div>
										<div>
											<span className="font-medium">Category:</span>
											<p>{viewingProduct.category}</p>
										</div>
										<div>
											<span className="font-medium">Price Range:</span>
											<p>
												{formatCurrency(viewingProduct.priceRange?.min)} -{' '}
												{formatCurrency(viewingProduct.priceRange?.max)}
											</p>
										</div>
										<div>
											<span className="font-medium">Consultation Fee:</span>
											<p>{formatCurrency(viewingProduct.consultationFee)}</p>
										</div>
										<div>
											<span className="font-medium">Rating:</span>
											<p>{viewingProduct.rating || 'N/A'}</p>
										</div>
										<div>
											<span className="font-medium">Views:</span>
											<p>{viewingProduct.views || 0}</p>
										</div>
									</div>
								</div>
							</div>

							<div>
								<h4 className="font-medium mb-2">Description</h4>
								<p className="text-gray-600">
									{viewingProduct.shortDescription}
								</p>
								{viewingProduct.fullDescription && (
									<p className="text-gray-600 mt-2">
										{viewingProduct.fullDescription}
									</p>
								)}
							</div>

							{viewingProduct.features &&
								viewingProduct.features.length > 0 && (
									<div>
										<h4 className="font-medium mb-2">Features</h4>
										<ul className="list-disc list-inside space-y-1">
											{viewingProduct.features.map((feature, index) => (
												<li key={index} className="text-gray-600">
													{feature}
												</li>
											))}
										</ul>
									</div>
								)}

							{/* ✅ ADD: Display tags in view modal */}
							{viewingProduct.tags && viewingProduct.tags.length > 0 && (
								<div>
									<h4 className="font-medium mb-2">Tags</h4>
									<div className="flex flex-wrap gap-2">
										{viewingProduct.tags.map((tag, index) => (
											<Badge key={index} variant="outline">
												{tag}
											</Badge>
										))}
									</div>
								</div>
							)}

							<div className="grid grid-cols-2 gap-4 text-sm">
								<div>
									<span className="font-medium">Customizable Packages:</span>
									<p>{viewingProduct.customizablePackages ? 'Yes' : 'No'}</p>
								</div>
								<div>
									<span className="font-medium">Created:</span>
									<p>
										{new Date(viewingProduct.createdAt).toLocaleDateString()}
									</p>
								</div>
							</div>
						</div>
					)}
					<DialogFooter>
						<Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
							Close
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
};

export default AdminProductManagement;
