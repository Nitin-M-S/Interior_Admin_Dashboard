// src/pages/AddProduct.jsx
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
	AlertCircle,
	CheckCircle,
	Globe,
	Lock,
	Package,
	Plus,
	RefreshCw,
	Settings,
	Trash2,
	Upload,
	X,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

// RTK Query hooks
import {
	useCreateProductMutation,
	useGetVendorAvailableCategoriesQuery,
	useGetVendorProfileQuery,
	useGetVendorSelectedCategoriesQuery,
} from '../store/api';

const AddProduct = () => {
	const navigate = useNavigate();
	const thumbnailInputRef = useRef(null);
	const galleryInputRef = useRef(null);
	const { isAuthenticated } = useSelector((state) => state.auth);

	// RTK Query hooks for data fetching
	const { data: vendorData, isLoading: vendorLoading } =
		useGetVendorProfileQuery(undefined, {
			skip: !isAuthenticated,
		});

	const { data: availableCategoriesData, isLoading: categoriesLoading } =
		useGetVendorAvailableCategoriesQuery(undefined, {
			skip: !isAuthenticated,
		});

	const { data: selectedCategoriesData, isLoading: selectedLoading } =
		useGetVendorSelectedCategoriesQuery(undefined, {
			skip: !isAuthenticated,
		});

	// RTK Query mutations
	const [createProduct, { isLoading: creatingProduct }] =
		useCreateProductMutation();

	// Process data from API responses
	const vendor = useMemo(() => vendorData?.data?.vendor, [vendorData]);

	const { platformCategories, vendorCategories } = useMemo(() => {
		const available = availableCategoriesData?.data || [];
		return {
			platformCategories:
				available.filter((cat) => cat?.source === 'platform') || [],
			vendorCategories:
				available.filter((cat) => cat?.source === 'vendor') || [],
		};
	}, [availableCategoriesData]);

	const selectedCategories = useMemo(() => {
		return selectedCategoriesData?.data || vendor?.categories || [];
	}, [selectedCategoriesData, vendor]);

	// Get all registered categories (selected platform + custom vendor)
	const registeredCategories = useMemo(() => {
		if (
			!Array.isArray(selectedCategories) ||
			!Array.isArray(platformCategories) ||
			!Array.isArray(vendorCategories)
		) {
			return [];
		}

		// Selected platform categories
		const selectedPlatformCategories = platformCategories
			.filter((cat) => cat && selectedCategories.includes(cat.title))
			.map((cat) => ({
				...cat,
				value: cat.title,
				label: `${cat.title} (Platform)`,
				type: 'platform',
			}));

		// Custom vendor categories
		const customCategories = vendorCategories.map((cat) => ({
			...cat,
			value: cat.title,
			label: `${cat.title} (Custom)`,
			type: 'vendor',
		}));

		return [...selectedPlatformCategories, ...customCategories];
	}, [platformCategories, vendorCategories, selectedCategories]);

	// ✅ FIXED: Simplified form data structure matching Product model
	const [formData, setFormData] = useState({
		name: '',
		category: '',
		shortDescription: '',
		fullDescription: '',
		priceRange: {
			min: '',
			max: '',
		},
		consultationFee: '',
		features: [''],
		tags: [''],
		customizablePackages: false,
	});

	const [thumbnailImage, setThumbnailImage] = useState(null);
	const [thumbnailPreview, setThumbnailPreview] = useState(null);
	const [galleryImages, setGalleryImages] = useState([]);
	const [galleryPreviews, setGalleryPreviews] = useState([]);
	const [formError, setFormError] = useState('');
	const [notification, setNotification] = useState(null);

	// Debug logging
	useEffect(() => {
		console.log('🔍 DEBUG - Vendor Data:', vendor);
		console.log('🔍 DEBUG - Registered Categories:', registeredCategories);
		console.log(
			'🔍 DEBUG - Available Categories:',
			registeredCategories.map((cat) => cat.value)
		);
	}, [vendor, registeredCategories]);

	// Notification helper
	const addNotification = (notif) => {
		setNotification(notif);
		setTimeout(() => setNotification(null), notif.duration || 3000);
	};

	// Handle form input changes
	const handleInputChange = (field, value) => {
		if (field.includes('.')) {
			const [parent, child] = field.split('.');
			setFormData((prev) => ({
				...prev,
				[parent]: {
					...prev[parent],
					[child]: value,
				},
			}));
		} else {
			setFormData((prev) => ({ ...prev, [field]: value }));
		}
	};

	// Handle array field changes
	const handleArrayChange = (field, index, value) => {
		setFormData((prev) => ({
			...prev,
			[field]: prev[field].map((item, i) => (i === index ? value : item)),
		}));
	};

	// Add new array item
	const addArrayItem = (field) => {
		setFormData((prev) => ({
			...prev,
			[field]: [...prev[field], ''],
		}));
	};

	// Remove array item
	const removeArrayItem = (field, index) => {
		if (formData[field].length > 1) {
			setFormData((prev) => ({
				...prev,
				[field]: prev[field].filter((_, i) => i !== index),
			}));
		}
	};

	// Handle thumbnail image upload
	const handleThumbnailUpload = (e) => {
		const file = e.target.files[0];
		if (file) {
			if (file.size > 5 * 1024 * 1024) {
				setFormError('Thumbnail image file too large. Maximum size is 5MB.');
				return;
			}

			if (!file.type.startsWith('image/')) {
				setFormError('Please select a valid image file for thumbnail.');
				return;
			}

			setThumbnailImage(file);
			setFormError('');

			const reader = new FileReader();
			reader.onload = (e) => {
				setThumbnailPreview(e.target.result);
			};
			reader.readAsDataURL(file);
		}
	};

	// Handle gallery images upload
	const handleGalleryUpload = (e) => {
		const files = Array.from(e.target.files);
		if (files.length === 0) return;

		if (galleryImages.length + files.length > 10) {
			setFormError('Maximum 10 gallery images allowed.');
			return;
		}

		for (let file of files) {
			if (file.size > 5 * 1024 * 1024) {
				setFormError(
					'One or more gallery images are too large. Maximum size is 5MB per image.'
				);
				return;
			}
			if (!file.type.startsWith('image/')) {
				setFormError('Please select only valid image files for gallery.');
				return;
			}
		}

		setGalleryImages((prev) => [...prev, ...files]);
		setFormError('');

		files.forEach((file) => {
			const reader = new FileReader();
			reader.onload = (e) => {
				setGalleryPreviews((prev) => [...prev, e.target.result]);
			};
			reader.readAsDataURL(file);
		});
	};

	// Remove gallery image
	const removeGalleryImage = (index) => {
		setGalleryImages((prev) => prev.filter((_, i) => i !== index));
		setGalleryPreviews((prev) => prev.filter((_, i) => i !== index));
	};

	// Remove thumbnail image
	const removeThumbnailImage = () => {
		setThumbnailImage(null);
		setThumbnailPreview(null);
		if (thumbnailInputRef.current) {
			thumbnailInputRef.current.value = '';
		}
	};

	// Enhanced form validation
	const validateForm = () => {
		setFormError('');

		// Check vendor data
		if (!vendor || !vendor._id || !vendor.name) {
			setFormError(
				'Vendor information not available. Please refresh and try again.'
			);
			return false;
		}

		// Validate name (3-100 characters)
		if (!formData.name || formData.name.trim().length < 3) {
			setFormError('Product name must be at least 3 characters long');
			return false;
		}

		if (formData.name.trim().length > 100) {
			setFormError('Product name must be less than 100 characters');
			return false;
		}

		if (!formData.category) {
			setFormError('Please select a category');
			return false;
		}

		const categoryExists = registeredCategories.some(
			(cat) => cat.value === formData.category
		);
		if (!categoryExists) {
			setFormError(
				'Selected category is not valid. Please choose from available categories.'
			);
			return false;
		}

		if (
			!formData.shortDescription ||
			formData.shortDescription.trim().length < 3
		) {
			setFormError('Short description must be at least 3 characters long');
			return false;
		}

		if (formData.shortDescription.trim().length > 500) {
			setFormError('Short description must be less than 500 characters');
			return false;
		}

		// Validate price range
		if (!formData.priceRange.min || !formData.priceRange.max) {
			setFormError('Price range (min and max) is required');
			return false;
		}

		if (
			parseFloat(formData.priceRange.min) >= parseFloat(formData.priceRange.max)
		) {
			setFormError('Maximum price must be greater than minimum price');
			return false;
		}

		// Validate thumbnail image
		if (!thumbnailImage) {
			setFormError('Thumbnail image is required');
			return false;
		}

		return true;
	};

	// ✅ FIXED: Proper form submission
	const handleSubmit = async () => {
		if (!validateForm()) return;

		try {
			setFormError('');

			console.log('🔍 Form validation passed');
			console.log('🔍 Selected Category:', formData.category);
			console.log(
				'🔍 Available Categories:',
				registeredCategories.map((cat) => cat.value)
			);
			console.log('🔍 Vendor Info:', { id: vendor._id, name: vendor.name });

			// ✅ FIXED: Prepare product data exactly as backend expects
			const productData = {
				name: formData.name.trim(),
				category: formData.category,
				shortDescription: formData.shortDescription.trim(),
				vendorId: vendor._id,
				vendorName: vendor.name,
				fullDescription: formData.fullDescription.trim(),
				priceRange: {
					min: parseFloat(formData.priceRange.min),
					max: parseFloat(formData.priceRange.max),
				},
				consultationFee: formData.consultationFee
					? parseFloat(formData.consultationFee)
					: 0,
				features: formData.features.filter((item) => item.trim()),
				tags: formData.tags.filter((item) => item.trim()),
				customizablePackages: formData.customizablePackages,
				status: 'active',
			};

			console.log('🔍 Submitting Product Data:', productData);

			// Prepare images
			const images = {
				thumbnail: thumbnailImage,
				gallery: galleryImages,
			};

			console.log('🔍 Images being sent:', {
				thumbnailExists: !!thumbnailImage,
				thumbnailType: thumbnailImage?.type,
				galleryCount: galleryImages.length,
			});

			// Create product
			const result = await createProduct({
				productData,
				images,
			}).unwrap();

			console.log('✅ Product created successfully:', result);

			addNotification({
				type: 'success',
				message: 'Product/Service created successfully!',
				duration: 3000,
			});

			// Reset form and navigate
			resetForm();
			setTimeout(() => {
				navigate('/vendor/list-products');
			}, 1500);
		} catch (error) {
			console.error('❌ Failed to create product:', error);
			console.error('❌ Error details:', error);

			// ✅ FIXED: Handle different error response formats
			if (error.data?.errors) {
				let errorMessages;

				if (Array.isArray(error.data.errors)) {
					if (typeof error.data.errors[0] === 'string') {
						errorMessages = error.data.errors.join('\n');
					} else {
						errorMessages = error.data.errors
							.map((err) => {
								const field =
									err.field || err.path || err.param || 'Unknown field';
								const message = err.message || err.msg || 'Unknown error';
								return `${field}: ${message}`;
							})
							.join('\n');
					}
				} else {
					errorMessages = 'Validation failed';
				}

				setFormError(`Validation errors:\n${errorMessages}`);
			} else if (error.data?.validationDetails) {
				const errorMessages = error.data.validationDetails
					.map((err) => {
						const field = err.field || err.path || err.param || 'Unknown field';
						const message = err.message || err.msg || 'Unknown error';
						return `${field}: ${message}`;
					})
					.join('\n');
				setFormError(`Validation errors:\n${errorMessages}`);
			} else {
				setFormError(
					error.data?.message || 'Failed to create product. Please try again.'
				);
			}
		}
	};

	// Reset form
	const resetForm = () => {
		setFormData({
			name: '',
			category: '',
			shortDescription: '',
			fullDescription: '',
			priceRange: { min: '', max: '' },
			consultationFee: '',
			features: [''],
			tags: [''],
			customizablePackages: false,
		});
		setThumbnailImage(null);
		setThumbnailPreview(null);
		setGalleryImages([]);
		setGalleryPreviews([]);
		setFormError('');

		if (thumbnailInputRef.current) thumbnailInputRef.current.value = '';
		if (galleryInputRef.current) galleryInputRef.current.value = '';
	};

	// Authentication check
	if (!isAuthenticated) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<Card className="w-full max-w-md">
					<CardContent className="pt-6">
						<div className="text-center">
							<AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
							<h2 className="text-xl font-semibold mb-2">
								Authentication Required
							</h2>
							<p className="text-gray-600 mb-4">
								Please log in to add products/services
							</p>
							<Button onClick={() => navigate('/login')}>Go to Login</Button>
						</div>
					</CardContent>
				</Card>
			</div>
		);
	}

	// Loading state
	const isLoading = vendorLoading || categoriesLoading || selectedLoading;
	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-center">
					<RefreshCw className="mx-auto h-8 w-8 animate-spin text-blue-500 mb-4" />
					<p className="text-gray-600">Loading...</p>
				</div>
			</div>
		);
	}

	// No categories available
	if (
		!Array.isArray(registeredCategories) ||
		registeredCategories.length === 0
	) {
		return (
			<div className="space-y-6">
				<div className="text-center py-12">
					<Package className="w-16 h-16 mx-auto text-gray-400 mb-4" />
					<h3 className="text-xl font-medium text-gray-900 mb-2">
						No Categories Available
					</h3>
					<p className="text-gray-500 mb-6">
						You need to select platform categories or create custom categories
						before adding products/services.
					</p>
					<div className="flex justify-center gap-3">
						<Button
							variant="outline"
							onClick={() => navigate('/vendor/add-category')}>
							<Globe className="w-4 h-4 mr-2" />
							Select Platform Categories
						</Button>
						<Button onClick={() => navigate('/vendor/add-category')}>
							<Plus className="w-4 h-4 mr-2" />
							Create Custom Category
						</Button>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			{/* Notification */}
			{notification && (
				<div
					className={`p-4 rounded-md ${
						notification.type === 'success'
							? 'bg-green-50 text-green-800 border border-green-200'
							: 'bg-red-50 text-red-800 border border-red-200'
					}`}>
					<p className="text-sm font-medium">{notification.message}</p>
				</div>
			)}

			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">
						Add Product/Service
					</h1>
					<p className="text-gray-600 mt-2">
						Create a new product or service offering under your registered
						categories.
					</p>
				</div>
				<div className="flex space-x-3">
					<Button
						variant="outline"
						onClick={() => navigate('/vendor/list-products')}>
						View All Products
					</Button>
					<Button
						variant="outline"
						onClick={() => navigate('/vendor/add-category')}>
						<Settings className="w-4 h-4 mr-2" />
						Manage Categories
					</Button>
				</div>
			</div>

			{/* Category Selection Info */}
			<Card className="border-blue-200 bg-blue-50">
				<CardContent className="p-4">
					<div className="flex items-center gap-3">
						<Package className="h-6 w-6 text-blue-600" />
						<div>
							<h3 className="font-medium text-blue-900">
								Available Categories: {registeredCategories.length}
							</h3>
							<p className="text-sm text-blue-700">
								Products must be assigned to one of your registered categories
							</p>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Main Form */}
			<Card>
				<CardHeader>
					<CardTitle>Product/Service Details</CardTitle>
				</CardHeader>
				<CardContent className="space-y-6">
					{/* Form Error */}
					{formError && (
						<div className="p-3 bg-red-50 border border-red-200 rounded-md">
							<div className="flex">
								<AlertCircle className="w-4 h-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
								<div className="text-sm text-red-600 whitespace-pre-line">
									{formError}
								</div>
							</div>
						</div>
					)}

					{/* Basic Information */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						{/* Name */}
						<div className="space-y-2">
							<Label htmlFor="name">Product/Service Name *</Label>
							<Input
								id="name"
								value={formData.name}
								onChange={(e) => handleInputChange('name', e.target.value)}
								placeholder="e.g., Modern Living Room Design"
							/>
							<p className="text-xs text-gray-500">
								{formData.name.length}/100 characters
							</p>
						</div>

						{/* Category */}
						<div className="space-y-2">
							<Label htmlFor="category">Category *</Label>
							<Select
								value={formData.category}
								onValueChange={(value) => handleInputChange('category', value)}>
								<SelectTrigger>
									<SelectValue placeholder="Select a category" />
								</SelectTrigger>
								<SelectContent>
									{registeredCategories.map((category) => (
										<SelectItem key={category._id} value={category.value}>
											<div className="flex items-center gap-2">
												{category.type === 'platform' ? (
													<Globe className="w-4 h-4 text-blue-600" />
												) : (
													<Lock className="w-4 h-4 text-green-600" />
												)}
												{category.label}
											</div>
										</SelectItem>
									))}
								</SelectContent>
							</Select>
							{formData.category && (
								<p className="text-xs text-gray-600">
									Selected:{' '}
									{
										registeredCategories.find(
											(cat) => cat.value === formData.category
										)?.label
									}
								</p>
							)}
						</div>
					</div>

					{/* Descriptions */}
					<div className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="shortDescription">Short Description *</Label>
							<Textarea
								id="shortDescription"
								value={formData.shortDescription}
								onChange={(e) =>
									handleInputChange('shortDescription', e.target.value)
								}
								placeholder="Brief description of your product/service (3-500 characters)"
								rows={2}
							/>
							<p className="text-xs text-gray-500">
								{formData.shortDescription.length}/500 characters
							</p>
						</div>

						<div className="space-y-2">
							<Label htmlFor="fullDescription">Full Description</Label>
							<Textarea
								id="fullDescription"
								value={formData.fullDescription}
								onChange={(e) =>
									handleInputChange('fullDescription', e.target.value)
								}
								placeholder="Detailed description of your product/service"
								rows={4}
							/>
						</div>
					</div>

					{/* Pricing */}
					<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
						<div className="space-y-2">
							<Label htmlFor="priceMin">Min Price (₹) *</Label>
							<Input
								id="priceMin"
								type="number"
								value={formData.priceRange.min}
								onChange={(e) =>
									handleInputChange('priceRange.min', e.target.value)
								}
								placeholder="50000"
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="priceMax">Max Price (₹) *</Label>
							<Input
								id="priceMax"
								type="number"
								value={formData.priceRange.max}
								onChange={(e) =>
									handleInputChange('priceRange.max', e.target.value)
								}
								placeholder="200000"
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="consultationFee">Consultation Fee (₹)</Label>
							<Input
								id="consultationFee"
								type="number"
								value={formData.consultationFee}
								onChange={(e) =>
									handleInputChange('consultationFee', e.target.value)
								}
								placeholder="5000"
							/>
						</div>
					</div>

					{/* Images Section */}
					<div className="space-y-4">
						<h3 className="text-lg font-medium">Images</h3>

						{/* Thumbnail Image */}
						<div className="space-y-2">
							<Label htmlFor="thumbnail">Thumbnail Image *</Label>
							<div className="space-y-3">
								<div className="flex items-center space-x-2">
									<Input
										ref={thumbnailInputRef}
										id="thumbnail"
										type="file"
										accept="image/*"
										onChange={handleThumbnailUpload}
										className="flex-1"
									/>
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={() => thumbnailInputRef.current?.click()}>
										<Upload className="w-4 h-4 mr-2" />
										Browse
									</Button>
								</div>

								{thumbnailPreview && (
									<div className="relative inline-block">
										<img
											src={thumbnailPreview}
											alt="Thumbnail preview"
											className="h-32 w-32 object-cover rounded-lg border"
										/>
										<Button
											type="button"
											variant="outline"
											size="sm"
											className="absolute top-1 right-1"
											onClick={removeThumbnailImage}>
											<X className="w-3 h-3" />
										</Button>
									</div>
								)}
							</div>
						</div>

						{/* Gallery Images */}
						<div className="space-y-2">
							<Label htmlFor="gallery">Gallery Images (Optional, Max 10)</Label>
							<div className="space-y-3">
								<div className="flex items-center space-x-2">
									<Input
										ref={galleryInputRef}
										id="gallery"
										type="file"
										accept="image/*"
										multiple
										onChange={handleGalleryUpload}
										className="flex-1"
									/>
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={() => galleryInputRef.current?.click()}>
										<Upload className="w-4 h-4 mr-2" />
										Add Images
									</Button>
								</div>

								{galleryPreviews.length > 0 && (
									<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
										{galleryPreviews.map((preview, index) => (
											<div key={index} className="relative">
												<img
													src={preview}
													alt={`Gallery ${index + 1}`}
													className="h-24 w-24 object-cover rounded-lg border"
												/>
												<Button
													type="button"
													variant="outline"
													size="sm"
													className="absolute top-1 right-1"
													onClick={() => removeGalleryImage(index)}>
													<X className="w-3 h-3" />
												</Button>
											</div>
										))}
									</div>
								)}
							</div>
						</div>
					</div>

					{/* Dynamic Array Fields */}
					{[
						{
							field: 'features',
							label: 'Features',
							placeholder: 'e.g., 3D Visualization included',
						},
						{
							field: 'tags',
							label: 'Tags',
							placeholder: 'e.g., Modern, Minimalist',
						},
					].map(({ field, label, placeholder }) => (
						<div key={field} className="space-y-2">
							<Label>{label}</Label>
							{formData[field].map((item, index) => (
								<div key={index} className="flex items-center space-x-2">
									<Input
										value={item}
										onChange={(e) =>
											handleArrayChange(field, index, e.target.value)
										}
										placeholder={placeholder}
										className="flex-1"
									/>
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={() => removeArrayItem(field, index)}
										disabled={formData[field].length === 1}>
										<Trash2 className="w-4 h-4" />
									</Button>
								</div>
							))}
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={() => addArrayItem(field)}>
								<Plus className="w-4 h-4 mr-2" />
								Add {label.slice(0, -1)}
							</Button>
						</div>
					))}

					{/* Customizable Packages */}
					<div className="flex items-center space-x-2">
						<input
							id="customizable"
							type="checkbox"
							checked={formData.customizablePackages}
							onChange={(e) =>
								handleInputChange('customizablePackages', e.target.checked)
							}
							className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
						/>
						<Label htmlFor="customizable">Offers customizable packages</Label>
					</div>
				</CardContent>
			</Card>

			{/* Action Buttons */}
			<div className="flex justify-between">
				<div className="flex space-x-3">
					<Button variant="outline" onClick={resetForm}>
						Reset Form
					</Button>
				</div>

				<div className="flex space-x-3">
					<Button
						variant="outline"
						onClick={() => navigate('/vendor/list-products')}>
						Cancel
					</Button>
					<Button onClick={handleSubmit} disabled={creatingProduct}>
						{creatingProduct ? (
							<>
								<RefreshCw className="w-4 h-4 mr-2 animate-spin" />
								Creating...
							</>
						) : (
							<>
								<Plus className="w-4 h-4 mr-2" />
								Create Product/Service
							</>
						)}
					</Button>
				</div>
			</div>
		</div>
	);
};

export default AddProduct;
