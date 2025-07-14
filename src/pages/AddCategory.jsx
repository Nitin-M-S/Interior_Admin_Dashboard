// src/pages/AddCategory.jsx
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Textarea } from '@/components/ui/textarea';
import {
	AlertCircle,
	CheckCircle,
	Edit,
	Eye,
	EyeOff,
	Globe,
	Package,
	Plus,
	RefreshCw,
	Settings,
	Star,
	Trash2,
	Upload,
	User,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useGetVendorDashboardQuery } from '../store/api';
// ✅ Import RTK Query hooks instead of context
import {
	useCreateVendorCategoryMutation,
	useDeleteVendorCategoryMutation,
	useGetAllCategoriesQuery,
	useGetVendorAvailableCategoriesQuery,
	useGetVendorProfileQuery,
	useGetVendorSelectedCategoriesQuery,
	useUpdateVendorCategoryMutation,
	useUpdateVendorSelectedCategoriesMutation,
} from '../store/api';

const AddCategory = () => {
	const navigate = useNavigate();
	const fileInputRef = useRef(null);
	const { isAuthenticated } = useSelector((state) => state.auth);

	// ✅ RTK Query hooks for data fetching
	const { data: vendorData, isLoading: vendorLoading } =
		useGetVendorProfileQuery(undefined, {
			skip: !isAuthenticated,
		});

	const {
		data: availableCategoriesData,
		isLoading: categoriesLoading,
		refetch: refetchCategories,
	} = useGetVendorAvailableCategoriesQuery(undefined, {
		skip: !isAuthenticated,
	});

	const {
		data: selectedCategoriesData,
		isLoading: selectedLoading,
		refetch: refetchSelected,
	} = useGetVendorSelectedCategoriesQuery(undefined, {
		skip: !isAuthenticated,
	});

	const { data: allCategoriesData } = useGetAllCategoriesQuery('platform', {
		skip: !isAuthenticated,
	});

	// ✅ RTK Query mutations
	const [updateSelectedCategories, { isLoading: updatingSelection }] =
		useUpdateVendorSelectedCategoriesMutation();
	const [createVendorCategory, { isLoading: creatingCategory }] =
		useCreateVendorCategoryMutation();
	const [updateVendorCategory, { isLoading: updatingCategory }] =
		useUpdateVendorCategoryMutation();
	const [deleteVendorCategory, { isLoading: deletingCategory }] =
		useDeleteVendorCategoryMutation();

	// ✅ Process data from API responses
	const vendor = useMemo(() => vendorData?.data?.vendor, [vendorData]);

	const { platformCategories, vendorCategories } = useMemo(() => {
		const available = availableCategoriesData?.data || [];
		return {
			platformCategories: available.filter((cat) => cat.source === 'platform'),
			vendorCategories: available.filter((cat) => cat.source === 'vendor'),
		};
	}, [availableCategoriesData]);

	const selectedCategories = useMemo(() => {
		return selectedCategoriesData?.data || vendor?.categories || [];
	}, [selectedCategoriesData, vendor]);

	// Local state management
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [isEditMode, setIsEditMode] = useState(false);
	const [editingCategory, setEditingCategory] = useState(null);
	const [formError, setFormError] = useState('');
	const [imagePreview, setImagePreview] = useState(null);
	const [notification, setNotification] = useState(null);

	// ✅ Platform category selection state
	const [isSelectionDialogOpen, setIsSelectionDialogOpen] = useState(false);
	const [tempSelectedCategories, setTempSelectedCategories] = useState([]);

	// Form data state
	const [categoryData, setCategoryData] = useState({
		title: '',
		description: '',
		image: null,
		isActive: true,
		type: 'room',
		metadata: {
			seoTitle: '',
			seoDescription: '',
			tags: [],
		},
	});

	// In AddCategory.jsx - add this useEffect for debugging
	useEffect(() => {
		console.log(
			'🔍 DEBUG - Available Categories Raw Data:',
			availableCategoriesData
		);
		console.log('🔍 DEBUG - Filtered Platform Categories:', platformCategories);
		console.log('🔍 DEBUG - Filtered Vendor Categories:', vendorCategories);

		if (availableCategoriesData?.data) {
			console.log('🔍 DEBUG - All categories with source field:');
			availableCategoriesData.data.forEach((cat, index) => {
				console.log(
					`  ${index + 1}. ${cat.title} - source: ${
						cat.source
					} - categoryType: ${cat.categoryType}`
				);
			});
		}
	}, [availableCategoriesData, platformCategories, vendorCategories]);

	// ✅ Initialize temp selected categories
	useEffect(() => {
		if (selectedCategories && selectedCategories.length > 0) {
			setTempSelectedCategories([...selectedCategories]);
		}
	}, [selectedCategories]);

	// ✅ Notification helper
	const addNotification = (notif) => {
		setNotification(notif);
		setTimeout(() => setNotification(null), notif.duration || 3000);
	};

	// ✅ Format date helper
	const formatDate = (dateString) => {
		if (!dateString) return 'N/A';
		return new Date(dateString).toLocaleDateString();
	};

	// ✅ Handle platform category selection
	const handlePlatformCategoryToggle = (categoryTitle) => {
		setTempSelectedCategories((prev) => {
			if (prev.includes(categoryTitle)) {
				return prev.filter((cat) => cat !== categoryTitle);
			} else {
				return [...prev, categoryTitle];
			}
		});
	};
	const { refetch: refetchDashboard } = useGetVendorDashboardQuery(undefined, {
		skip: !isAuthenticated,
	});
	// ✅ Save platform category selection
	const handleSaveCategorySelection = async () => {
		try {
			await updateSelectedCategories({
				selectedCategories: tempSelectedCategories,
			}).unwrap();

			addNotification({
				type: 'success',
				message: `Selected ${tempSelectedCategories.length} platform categories successfully!`,
				duration: 3000,
			});

			setIsSelectionDialogOpen(false);

			await Promise.all([
				refetchSelected(),
				refetchDashboard(), // Force dashboard refresh
				refetchCategories(),
			]);
		} catch (error) {
			console.error('Failed to update category selection:', error);
			addNotification({
				type: 'error',
				message: error.data?.message || 'Failed to update category selection',
				duration: 5000,
			});
		}
	};

	// Reset form to initial state
	const resetForm = () => {
		setCategoryData({
			title: '',
			description: '',
			image: null,
			isActive: true,
			type: 'room',
			metadata: {
				seoTitle: '',
				seoDescription: '',
				tags: [],
			},
		});
		setImagePreview(null);
		setFormError('');
		setIsEditMode(false);
		setEditingCategory(null);
		if (fileInputRef.current) {
			fileInputRef.current.value = '';
		}
	};

	// Validate form data
	const validateForm = () => {
		setFormError('');

		if (!categoryData.title.trim()) {
			setFormError('Please enter a category title');
			return false;
		}

		if (categoryData.title.length < 3) {
			setFormError('Category title must be at least 3 characters long');
			return false;
		}

		if (!categoryData.description.trim()) {
			setFormError('Please enter a category description');
			return false;
		}

		if (categoryData.description.length < 10) {
			setFormError('Category description must be at least 10 characters long');
			return false;
		}

		// Check for duplicate category names (vendor-specific)
		const isDuplicate = vendorCategories.some(
			(cat) =>
				cat.title.toLowerCase() === categoryData.title.toLowerCase() &&
				(!isEditMode || cat._id !== editingCategory?._id)
		);

		if (isDuplicate) {
			setFormError(
				'A category with this title already exists in your categories'
			);
			return false;
		}

		// Check if title conflicts with platform categories
		const conflictsWithPlatform = platformCategories.some(
			(cat) => cat.title.toLowerCase() === categoryData.title.toLowerCase()
		);

		if (conflictsWithPlatform) {
			setFormError(
				'This title conflicts with a platform category. Please choose a different name.'
			);
			return false;
		}

		return true;
	};

	// ✅ Enhanced form submission
	// In AddCategory.jsx - update the handleSubmitCategory function
	const handleSubmitCategory = async () => {
		if (!validateForm()) return;

		try {
			setFormError('');

			if (isEditMode && editingCategory) {
				// Update existing vendor category
				await updateVendorCategory({
					categoryId: editingCategory._id || editingCategory.id,
					categoryData,
					image: categoryData.image,
				}).unwrap();

				addNotification({
					type: 'success',
					message: 'Category updated successfully!',
					duration: 3000,
				});
			} else {
				// Create new vendor category
				await createVendorCategory({
					categoryData,
					image: categoryData.image,
				}).unwrap();

				addNotification({
					type: 'success',
					message: 'Category created successfully!',
					duration: 3000,
				});
			}

			// Reset form and close dialog
			resetForm();
			setIsDialogOpen(false);

			// ✅ ENHANCED: Force multiple cache refreshes
			await Promise.all([
				refetchCategories(), // Force refresh available categories
				refetchSelected(), // Force refresh selected categories
				refetchDashboard(), // Force refresh dashboard data
			]);
		} catch (error) {
			console.error('Failed to save category:', error);
			setFormError(
				error.data?.message || 'Failed to save category. Please try again.'
			);
		}
	};

	// Handle edit category
	const handleEditCategory = (category) => {
		setEditingCategory(category);
		setIsEditMode(true);
		setCategoryData({
			title: category.title || '',
			description: category.description || '',
			image: null,
			isActive: category.isActive !== false,
			type: category.type || 'room',
			metadata: category.metadata || {
				seoTitle: '',
				seoDescription: '',
				tags: [],
			},
		});

		// Set image preview if category has an image
		if (category.imageUrl) {
			setImagePreview(category.imageUrl);
		}

		setIsDialogOpen(true);
	};

	// ✅ Enhanced delete
	const handleDeleteCategory = async (categoryId) => {
		if (
			!window.confirm(
				'Are you sure you want to delete this category? This action cannot be undone and will affect any products using this category.'
			)
		) {
			return;
		}

		try {
			await deleteVendorCategory(categoryId).unwrap();

			addNotification({
				type: 'success',
				message: 'Category deleted successfully!',
				duration: 3000,
			});

			refetchCategories();
		} catch (error) {
			console.error('Failed to delete category:', error);
			addNotification({
				type: 'error',
				message: error.data?.message || 'Failed to delete category',
				duration: 5000,
			});
		}
	};

	// Handle image upload
	const handleImageUpload = (e) => {
		const file = e.target.files[0];
		if (file) {
			// Validate file size (5MB limit)
			if (file.size > 5 * 1024 * 1024) {
				setFormError('Image file too large. Maximum size is 5MB.');
				return;
			}

			// Validate file type
			if (!file.type.startsWith('image/')) {
				setFormError('Please select a valid image file.');
				return;
			}

			setCategoryData({ ...categoryData, image: file });
			setFormError('');

			// Create image preview
			const reader = new FileReader();
			reader.onload = (e) => {
				setImagePreview(e.target.result);
			};
			reader.readAsDataURL(file);
		}
	};

	// Remove selected image
	const handleRemoveImage = () => {
		setCategoryData({ ...categoryData, image: null });
		setImagePreview(null);
		if (fileInputRef.current) {
			fileInputRef.current.value = '';
		}
	};

	// ✅ Enhanced refresh
	const handleRefreshData = async () => {
		try {
			await Promise.all([refetchCategories(), refetchSelected()]);
			addNotification({
				type: 'success',
				message: 'Data refreshed successfully!',
				duration: 3000,
			});
		} catch (error) {
			console.error('Failed to refresh data:', error);
			addNotification({
				type: 'error',
				message: 'Failed to refresh data',
				duration: 5000,
			});
		}
	};

	// Close dialog and reset form
	const handleCloseDialog = () => {
		setIsDialogOpen(false);
		resetForm();
	};

	// Close selection dialog
	const handleCloseSelectionDialog = () => {
		setIsSelectionDialogOpen(false);
		setTempSelectedCategories([...selectedCategories]);
	};

	// Authentication check
	if (!isAuthenticated) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<Card className="w-96">
					<CardContent className="p-8 text-center">
						<AlertCircle className="w-12 h-12 mx-auto text-red-500 mb-4" />
						<h2 className="text-xl font-semibold text-gray-900 mb-2">
							Authentication Required
						</h2>
						<p className="text-gray-600 mb-4">
							Please log in to manage your categories
						</p>
						<Button onClick={() => navigate('/login')} className="w-full">
							Go to Login
						</Button>
					</CardContent>
				</Card>
			</div>
		);
	}

	// Loading state
	if (vendorLoading || categoriesLoading || selectedLoading) {
		return (
			<div className="space-y-6">
				<div className="text-center py-12">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
					<p className="mt-4 text-gray-600">Loading your categories...</p>
				</div>
			</div>
		);
	}

	const isLoading = creatingCategory || updatingCategory || deletingCategory;

	return (
		<div className="space-y-6">
			{/* ✅ Notification Display */}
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

			{/* Page Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">
						Manage Categories
					</h1>
					<p className="text-gray-600 mt-1">
						Select platform categories and create your own custom categories.
					</p>
				</div>
				<div className="flex space-x-3">
					<Button
						variant="outline"
						size="sm"
						onClick={handleRefreshData}
						disabled={isLoading}>
						<RefreshCw className="w-4 h-4 mr-2" />
						Refresh
					</Button>
					<Button
						variant="outline"
						onClick={() => setIsSelectionDialogOpen(true)}
						disabled={isLoading}>
						<Settings className="w-4 h-4 mr-2" />
						Select Categories
					</Button>
					<Button onClick={() => setIsDialogOpen(true)} disabled={isLoading}>
						<Plus className="w-4 h-4 mr-2" />
						Add Custom Category
					</Button>
				</div>
			</div>

			{/* ✅ Enhanced Vendor Info with Category Stats */}
			{vendor && (
				<Card className="border-blue-200 bg-blue-50">
					<CardContent className="p-6">
						<div className="flex items-center justify-between">
							<div className="flex items-center space-x-4">
								<Avatar className="h-12 w-12">
									{vendor.profileImageUrl || vendor.images?.profileImage ? (
										<img
											src={
												vendor.profileImageUrl || vendor.images?.profileImage
											}
											alt={vendor.name}
											className="w-full h-full object-cover rounded-full"
											onError={(e) => {
												e.target.src = '/placeholder-avatar.jpg';
											}}
										/>
									) : (
										<div className="w-full h-full bg-blue-100 rounded-full flex items-center justify-center">
											<Package className="w-6 h-6 text-blue-600" />
										</div>
									)}
								</Avatar>
								<div>
									<h3 className="font-semibold text-gray-900">
										{vendor.name || 'Your Business'}
									</h3>
									<p className="text-sm text-gray-600">
										{selectedCategories?.length || 0} selected platform •{' '}
										{vendorCategories?.length || 0} custom •{' '}
										{vendor.professionType || 'Interior Designer'}
									</p>
								</div>
							</div>
							<div className="text-right">
								<p className="text-sm font-medium text-blue-800">
									Total Categories:{' '}
									{(selectedCategories?.length || 0) +
										(vendorCategories?.length || 0)}
								</p>
								<p className="text-sm text-gray-600">
									{vendor.location?.city && vendor.location?.state
										? `${vendor.location.city}, ${vendor.location.state}`
										: 'Location not set'}
								</p>
							</div>
						</div>
					</CardContent>
				</Card>
			)}

			{/* ✅ Platform Categories Selection Overview */}
			<Card className="border-green-200 bg-green-50">
				<CardHeader>
					<CardTitle className="flex items-center justify-between text-green-800">
						<span className="flex items-center">
							<Globe className="w-5 h-5 mr-2" />
							Platform Categories ({platformCategories?.length || 0} available)
						</span>
						<Button
							variant="outline"
							size="sm"
							onClick={() => setIsSelectionDialogOpen(true)}
							className="text-green-700 border-green-300 hover:bg-green-100"
							disabled={isLoading}>
							<Settings className="w-4 h-4 mr-2" />
							Manage Selection
						</Button>
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div>
							<p className="text-sm text-green-700 mb-3">
								<strong>
									Selected Platform Categories (
									{selectedCategories?.length || 0}):
								</strong>
							</p>
							{selectedCategories && selectedCategories.length > 0 ? (
								<div className="flex flex-wrap gap-2">
									{selectedCategories.slice(0, 6).map((categoryTitle) => (
										<Badge
											key={categoryTitle}
											variant="default"
											className="bg-green-600 text-white">
											<Star className="w-3 h-3 mr-1" />
											{categoryTitle}
										</Badge>
									))}
									{selectedCategories.length > 6 && (
										<Badge
											variant="outline"
											className="text-green-700 border-green-300">
											+{selectedCategories.length - 6} more
										</Badge>
									)}
								</div>
							) : (
								<p className="text-sm text-green-600 italic">
									No platform categories selected yet. Click "Manage Selection"
									to choose from {platformCategories?.length || 0} available
									categories.
								</p>
							)}
						</div>
						<div>
							<p className="text-sm text-green-700 mb-3">
								<strong>
									Available to Select (
									{(platformCategories?.length || 0) -
										(selectedCategories?.length || 0)}
									):
								</strong>
							</p>
							{platformCategories && platformCategories.length > 0 ? (
								<div className="flex flex-wrap gap-2">
									{platformCategories
										.filter((cat) => !selectedCategories?.includes(cat.title))
										.slice(0, 4)
										.map((category) => (
											<Badge
												key={category._id}
												variant="outline"
												className="text-green-700 border-green-300">
												{category.title}
											</Badge>
										))}
									{platformCategories.length -
										(selectedCategories?.length || 0) >
										4 && (
										<Badge
											variant="outline"
											className="text-green-700 border-green-300">
											+
											{platformCategories.length -
												(selectedCategories?.length || 0) -
												4}{' '}
											more
										</Badge>
									)}
								</div>
							) : (
								<p className="text-sm text-green-600 italic">
									Loading platform categories...
								</p>
							)}
						</div>
					</div>
				</CardContent>
			</Card>

			{/* ✅ Enhanced Vendor Categories Section */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center justify-between">
						<span className="flex items-center">
							<User className="w-5 h-5 mr-2" />
							Your Custom Categories ({vendorCategories?.length || 0})
						</span>
						<Button
							variant="outline"
							size="sm"
							onClick={() => setIsDialogOpen(true)}
							disabled={isLoading}>
							<Plus className="w-4 h-4 mr-2" />
							Add Custom Category
						</Button>
						<Button
							onClick={() => {
								refetchCategories();
								console.log('🔄 Force refreshing categories...');
							}}
							variant="outline">
							Force Refresh Categories
						</Button>
					</CardTitle>
				</CardHeader>
				<CardContent>
					{vendorCategories && vendorCategories.length > 0 ? (
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
							{vendorCategories.map((category) => (
								<Card
									key={category._id || category.id}
									className="hover:shadow-md transition-shadow border-purple-200">
									<CardContent className="p-4">
										{/* Category Image */}
										{category.imageUrl && (
											<div className="w-full h-32 bg-gray-100 rounded-lg mb-3 overflow-hidden">
												<img
													src={category.imageUrl}
													alt={category.title}
													className="w-full h-full object-cover"
													onError={(e) => {
														e.target.src = '/placeholder-category.jpg';
													}}
												/>
											</div>
										)}

										{/* Category Header */}
										<div className="flex items-start justify-between mb-2">
											<h4 className="font-medium text-gray-900 flex-1">
												{category.title}
											</h4>
											<div className="flex items-center space-x-1 ml-2">
												<Badge
													variant={category.isActive ? 'default' : 'secondary'}
													className="text-xs">
													{category.isActive ? 'Active' : 'Inactive'}
												</Badge>
												{category.isActive ? (
													<Eye className="w-3 h-3 text-green-600" />
												) : (
													<EyeOff className="w-3 h-3 text-gray-400" />
												)}
											</div>
										</div>

										{/* Category Description */}
										<p className="text-sm text-gray-600 mb-3 line-clamp-2">
											{category.description}
										</p>

										{/* Category Meta */}
										<div className="flex flex-wrap gap-1 mb-3">
											<Badge variant="outline" className="text-xs">
												{category.type || 'room'}
											</Badge>
											<Badge
												variant="outline"
												className="text-xs text-purple-600">
												Custom
											</Badge>
											{category.source === 'vendor' && (
												<Badge
													variant="outline"
													className="text-xs text-indigo-600">
													Editable
												</Badge>
											)}
										</div>

										{/* Created Date */}
										<p className="text-xs text-gray-500 mb-3">
											Created: {formatDate(category.createdAt)}
										</p>

										{/* Action Buttons */}
										<div className="flex justify-between items-center">
											<Button
												variant="outline"
												size="sm"
												onClick={() => handleEditCategory(category)}
												disabled={category.source !== 'vendor' || isLoading}>
												<Edit className="w-3 h-3 mr-1" />
												Edit
											</Button>
											<Button
												variant="outline"
												size="sm"
												onClick={() =>
													handleDeleteCategory(category._id || category.id)
												}
												disabled={category.source !== 'vendor' || isLoading}
												className="text-red-600 hover:text-red-700 hover:border-red-300">
												<Trash2 className="w-3 h-3 mr-1" />
												Delete
											</Button>
										</div>
									</CardContent>
								</Card>
							))}
						</div>
					) : (
						<div className="text-center py-12">
							<Package className="w-16 h-16 mx-auto text-gray-400 mb-4" />
							<h3 className="text-xl font-medium text-gray-900 mb-2">
								No custom categories yet
							</h3>
							<p className="text-gray-500 mb-6">
								Create your own categories to better organize your interior
								design services. You can also select from{' '}
								{platformCategories?.length || 0} platform categories.
							</p>
							<div className="flex justify-center gap-3">
								<Button
									variant="outline"
									onClick={() => setIsSelectionDialogOpen(true)}
									disabled={isLoading}>
									<Globe className="w-5 h-5 mr-2" />
									Select Platform Categories
								</Button>
								<Button
									onClick={() => setIsDialogOpen(true)}
									disabled={isLoading}>
									<Plus className="w-5 h-5 mr-2" />
									Create Custom Category
								</Button>
							</div>
						</div>
					)}
				</CardContent>
			</Card>

			{/* ✅ Platform Category Selection Dialog */}
			<Dialog
				open={isSelectionDialogOpen}
				onOpenChange={setIsSelectionDialogOpen}>
				<DialogContent className="sm:max-w-[800px] max-h-[80vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Select Platform Categories</DialogTitle>
						<p className="text-sm text-gray-600">
							Choose which platform categories you want to offer services for.
							Currently selected: {tempSelectedCategories.length}
						</p>
					</DialogHeader>

					<div className="space-y-4">
						{platformCategories && platformCategories.length > 0 ? (
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
								{platformCategories.map((category) => {
									const isSelected = tempSelectedCategories.includes(
										category.title
									);
									return (
										<Card
											key={category._id}
											className={`cursor-pointer transition-all ${
												isSelected
													? 'border-blue-500 bg-blue-50'
													: 'border-gray-200 hover:border-gray-300'
											}`}
											onClick={() =>
												handlePlatformCategoryToggle(category.title)
											}>
											<CardContent className="p-4">
												<div className="flex items-start justify-between">
													<div className="flex-1">
														<div className="flex items-center space-x-2 mb-2">
															<input
																type="checkbox"
																checked={isSelected}
																onChange={() =>
																	handlePlatformCategoryToggle(category.title)
																}
																className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
															/>
															<h4 className="font-medium text-gray-900">
																{category.title}
															</h4>
														</div>
														<p className="text-sm text-gray-600 mb-2">
															{category.description}
														</p>
														<div className="flex flex-wrap gap-1">
															<Badge variant="outline" className="text-xs">
																{category.type}
															</Badge>
															<Badge
																variant="outline"
																className="text-xs text-blue-600">
																Platform
															</Badge>
															{category.productCount > 0 && (
																<Badge
																	variant="outline"
																	className="text-xs text-green-600">
																	{category.productCount} products
																</Badge>
															)}
														</div>
													</div>
													{category.imageUrl && (
														<div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden ml-3">
															<img
																src={category.imageUrl}
																alt={category.title}
																className="w-full h-full object-cover"
															/>
														</div>
													)}
												</div>
											</CardContent>
										</Card>
									);
								})}
							</div>
						) : (
							<div className="text-center py-8">
								<Globe className="w-12 h-12 mx-auto text-gray-400 mb-4" />
								<p className="text-gray-500">
									No platform categories available
								</p>
							</div>
						)}
					</div>

					<DialogFooter className="gap-3">
						<Button
							variant="outline"
							onClick={handleCloseSelectionDialog}
							disabled={updatingSelection}>
							Cancel
						</Button>
						<Button
							onClick={handleSaveCategorySelection}
							disabled={updatingSelection}>
							{updatingSelection ? (
								<>
									<RefreshCw className="w-4 h-4 mr-2 animate-spin" />
									Saving...
								</>
							) : (
								<>Save Selection ({tempSelectedCategories.length})</>
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* ✅ Add/Edit Category Dialog */}
			<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
				<DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>
							{isEditMode
								? 'Edit Custom Category'
								: 'Create New Custom Category'}
						</DialogTitle>
						<p className="text-sm text-gray-600">
							{isEditMode
								? 'Update your custom category details'
								: 'Create a category specific to your business needs'}
						</p>
					</DialogHeader>

					{formError && (
						<div className="p-3 bg-red-50 border border-red-200 rounded-md">
							<div className="flex">
								<AlertCircle className="w-4 h-4 text-red-500 mr-2 mt-0.5" />
								<p className="text-sm text-red-600">{formError}</p>
							</div>
						</div>
					)}

					<div className="space-y-4">
						{/* Category Title */}
						<div className="space-y-2">
							<Label htmlFor="title" className="text-sm font-medium">
								Category Title *
							</Label>
							<Input
								id="title"
								placeholder="e.g., Luxury Modern Interiors, Smart Home Design"
								value={categoryData.title}
								onChange={(e) =>
									setCategoryData({ ...categoryData, title: e.target.value })
								}
								className="w-full"
							/>
							<p className="text-xs text-gray-500">
								This will be your custom category name, unique to your business.
							</p>
						</div>

						{/* Category Description */}
						<div className="space-y-2">
							<Label htmlFor="description" className="text-sm font-medium">
								Description *
							</Label>
							<Textarea
								id="description"
								placeholder="Describe what this category includes and the services you offer..."
								value={categoryData.description}
								onChange={(e) =>
									setCategoryData({
										...categoryData,
										description: e.target.value,
									})
								}
								rows={3}
								className="w-full"
							/>
						</div>

						{/* Category Type */}
						<div className="space-y-2">
							<Label htmlFor="type" className="text-sm font-medium">
								Category Type *
							</Label>
							<Select
								value={categoryData.type}
								onValueChange={(value) =>
									setCategoryData({ ...categoryData, type: value })
								}>
								<SelectTrigger>
									<SelectValue placeholder="Select category type" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="room">Room Type</SelectItem>
									<SelectItem value="service">Service</SelectItem>
									<SelectItem value="style">Design Style</SelectItem>
								</SelectContent>
							</Select>
						</div>

						{/* Category Image */}
						<div className="space-y-2">
							<Label htmlFor="image" className="text-sm font-medium">
								Category Image (Optional)
							</Label>
							<div className="space-y-3">
								<div className="flex items-center space-x-2">
									<Input
										ref={fileInputRef}
										id="image"
										type="file"
										accept="image/*"
										onChange={handleImageUpload}
										className="flex-1"
									/>
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={() => fileInputRef.current?.click()}>
										<Upload className="w-4 h-4 mr-2" />
										Browse
									</Button>
								</div>

								{imagePreview && (
									<div className="relative">
										<img
											src={imagePreview}
											alt="Preview"
											className="w-full h-32 object-cover rounded-lg border"
										/>
										<Button
											type="button"
											variant="outline"
											size="sm"
											className="absolute top-2 right-2"
											onClick={handleRemoveImage}>
											<Trash2 className="w-3 h-3" />
										</Button>
									</div>
								)}

								{categoryData.image && (
									<p className="text-sm text-green-600 flex items-center">
										<CheckCircle className="w-4 h-4 mr-1" />
										Image selected: {categoryData.image.name}
									</p>
								)}
							</div>
						</div>

						{/* SEO Metadata */}
						<div className="space-y-2">
							<Label htmlFor="seoTitle" className="text-sm font-medium">
								SEO Title (Optional)
							</Label>
							<Input
								id="seoTitle"
								placeholder="SEO optimized title for search engines"
								value={categoryData.metadata.seoTitle}
								onChange={(e) =>
									setCategoryData({
										...categoryData,
										metadata: {
											...categoryData.metadata,
											seoTitle: e.target.value,
										},
									})
								}
								className="w-full"
							/>
						</div>

						{/* Active Status */}
						<div className="flex items-center space-x-2">
							<input
								id="isActive"
								type="checkbox"
								checked={categoryData.isActive}
								onChange={(e) =>
									setCategoryData({
										...categoryData,
										isActive: e.target.checked,
									})
								}
								className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
							/>
							<Label htmlFor="isActive" className="text-sm font-medium">
								Category is active and visible to clients
							</Label>
						</div>
					</div>

					<DialogFooter className="gap-3">
						<Button
							variant="outline"
							onClick={handleCloseDialog}
							disabled={creatingCategory || updatingCategory}>
							Cancel
						</Button>
						<Button
							onClick={handleSubmitCategory}
							disabled={creatingCategory || updatingCategory}>
							{creatingCategory || updatingCategory ? (
								<>
									<RefreshCw className="w-4 h-4 mr-2 animate-spin" />
									{isEditMode ? 'Updating...' : 'Creating...'}
								</>
							) : (
								<>{isEditMode ? 'Update Category' : 'Create Category'}</>
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
};

export default AddCategory;
