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
	X,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
	useCreateVendorCategoryMutation,
	useDeleteVendorCategoryMutation,
	useGetAllCategoriesQuery,
	useGetVendorAvailableCategoriesQuery,
	useGetVendorDashboardQuery,
	useGetVendorProfileQuery,
	useGetVendorSelectedCategoriesQuery,
	useUpdateVendorCategoryMutation,
	useUpdateVendorSelectedCategoriesMutation,
} from '../store/api';

const AddCategory = () => {
	const navigate = useNavigate();
	const fileInputRef = useRef(null);
	const { isAuthenticated } = useSelector((state) => state.auth);

	// RTK Query hooks for data fetching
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

	// RTK Query mutations
	const [updateSelectedCategories, { isLoading: updatingSelection }] =
		useUpdateVendorSelectedCategoriesMutation();
	const [createVendorCategory, { isLoading: creatingCategory }] =
		useCreateVendorCategoryMutation();
	const [updateVendorCategory, { isLoading: updatingCategory }] =
		useUpdateVendorCategoryMutation();
	const [deleteVendorCategory, { isLoading: deletingCategory }] =
		useDeleteVendorCategoryMutation();

	// Process data from API responses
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

	// Platform category selection state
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

	// Initialize temp selected categories
	useEffect(() => {
		if (selectedCategories && selectedCategories.length > 0) {
			setTempSelectedCategories([...selectedCategories]);
		}
	}, [selectedCategories]);

	// Notification helper
	const addNotification = (notif) => {
		setNotification(notif);
		setTimeout(() => setNotification(null), notif.duration || 3000);
	};

	// Handle platform category selection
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

	// Save platform category selection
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
				refetchDashboard(),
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

	// Form submission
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

			// Force multiple cache refreshes
			await Promise.all([
				refetchCategories(),
				refetchSelected(),
				refetchDashboard(),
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

		// Use processedImageUrl with fallback
		if (category.processedImageUrl || category.imageUrl) {
			setImagePreview(category.processedImageUrl || category.imageUrl);
		}
		setIsDialogOpen(true);
	};

	// Delete category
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

	// Enhanced refresh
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
			<div className="flex h-screen items-center justify-center">
				<Card className="w-96">
					<CardContent className="pt-6">
						<div className="text-center">
							<AlertCircle className="mx-auto h-12 w-12 text-yellow-500" />
							<h3 className="mt-2 text-sm font-semibold text-gray-900">
								Please log in to manage your categories
							</h3>
						</div>
					</CardContent>
				</Card>
			</div>
		);
	}

	if (vendorLoading || categoriesLoading || selectedLoading) {
		return (
			<div className="flex h-screen items-center justify-center">
				<div className="text-center">
					<RefreshCw className="mx-auto h-8 w-8 animate-spin text-blue-500" />
					<p className="mt-2 text-sm text-gray-600">
						Loading your categories...
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="container mx-auto p-6 space-y-6">
			{/* Notification */}
			{notification && (
				<div
					className={`fixed top-4 right-4 z-50 rounded-md p-4 ${
						notification.type === 'success'
							? 'bg-green-50 text-green-800 border border-green-200'
							: 'bg-red-50 text-red-800 border border-red-200'
					}`}>
					<div className="flex">
						<div className="flex-shrink-0">
							{notification.type === 'success' ? (
								<CheckCircle className="h-5 w-5 text-green-400" />
							) : (
								<AlertCircle className="h-5 w-5 text-red-400" />
							)}
						</div>
						<div className="ml-3">
							<p className="text-sm font-medium">{notification.message}</p>
						</div>
					</div>
				</div>
			)}

			{/* Header */}
			<div className="flex items-center justify-between">
				<h1 className="text-2xl font-bold text-gray-900">
					Category Management
				</h1>
				<Button onClick={handleRefreshData} variant="outline" size="sm">
					<RefreshCw className="h-4 w-4 mr-2" />
					Refresh
				</Button>
			</div>

			{/* Platform Category Management Section */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Globe className="h-5 w-5" />
						Platform Category Management
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="flex items-center justify-between">
						<div>
							<p className="text-sm text-gray-600">
								Selected Platform Categories ({selectedCategories?.length || 0})
							</p>
							<p className="text-xs text-gray-500">
								Available to Select (
								{(platformCategories?.length || 0) -
									(selectedCategories?.length || 0)}
								)
							</p>
						</div>
						<Button onClick={() => setIsSelectionDialogOpen(true)}>
							<Settings className="h-4 w-4 mr-2" />
							Manage Selection
						</Button>
					</div>

					{/* Selected Categories Display */}
					{selectedCategories && selectedCategories.length > 0 ? (
						<div className="flex flex-wrap gap-2">
							{selectedCategories.slice(0, 8).map((category, index) => (
								<Badge key={index} variant="secondary">
									{category}
								</Badge>
							))}
							{selectedCategories.length > 8 && (
								<Badge variant="outline">
									+{selectedCategories.length - 8} more
								</Badge>
							)}
						</div>
					) : (
						<p className="text-sm text-gray-500">
							No platform categories selected yet. Click "Manage Selection" to
							choose from {platformCategories?.length || 0} available
							categories.
						</p>
					)}
				</CardContent>
			</Card>

			{/* Custom Categories Section */}
			<Card>
				<CardHeader className="flex flex-row items-center justify-between">
					<CardTitle className="flex items-center gap-2">
						<Package className="h-5 w-5" />
						Custom Categories ({vendorCategories?.length || 0})
					</CardTitle>
					<Button onClick={() => setIsDialogOpen(true)}>
						<Plus className="h-4 w-4 mr-2" />
						Add Category
					</Button>
				</CardHeader>
				<CardContent>
					{vendorCategories && vendorCategories.length > 0 ? (
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
							{vendorCategories.map((category) => (
								<Card
									key={category._id || category.id}
									className="hover:shadow-md transition-shadow">
									<CardHeader className="pb-2">
										<div className="flex items-start justify-between">
											<CardTitle className="text-lg">
												{category.title}
											</CardTitle>
											<div className="flex gap-2">
												<Button
													variant="ghost"
													size="sm"
													onClick={() => handleEditCategory(category)}>
													<Edit className="h-4 w-4" />
												</Button>
												<Button
													variant="ghost"
													size="sm"
													onClick={() =>
														handleDeleteCategory(category._id || category.id)
													}>
													<Trash2 className="h-4 w-4" />
												</Button>
											</div>
										</div>
									</CardHeader>
									<CardContent>
										{category.processedImageUrl || category.imageUrl ? (
											<img
												src={category.processedImageUrl || category.imageUrl}
												alt={category.title}
												className="w-full h-32 object-cover rounded-md mb-3"
											/>
										) : null}
										<p className="text-sm text-gray-600 line-clamp-3">
											{category.description}
										</p>
										<div className="mt-2 flex items-center gap-2">
											<Badge
												variant={category.isActive ? 'default' : 'secondary'}>
												{category.isActive ? 'Active' : 'Inactive'}
											</Badge>
											<Badge variant="outline">{category.type || 'room'}</Badge>
										</div>
									</CardContent>
								</Card>
							))}
						</div>
					) : (
						<div className="text-center py-8">
							<Package className="mx-auto h-12 w-12 text-gray-400" />
							<h3 className="mt-2 text-sm font-semibold text-gray-900">
								No Custom Categories
							</h3>
							<p className="mt-1 text-sm text-gray-500">
								Create your own categories to better organize your interior
								design services.
							</p>
							<div className="mt-6">
								<Button onClick={() => setIsDialogOpen(true)}>
									<Plus className="h-4 w-4 mr-2" />
									Create Category
								</Button>
							</div>
						</div>
					)}
				</CardContent>
			</Card>

			{/* Platform Category Selection Dialog */}
			<Dialog
				open={isSelectionDialogOpen}
				onOpenChange={setIsSelectionDialogOpen}>
				<DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Select Platform Categories</DialogTitle>
					</DialogHeader>
					<div className="space-y-4">
						<p className="text-sm text-gray-600">
							Choose from {platformCategories?.length || 0} available platform
							categories. Currently selected: {tempSelectedCategories.length}
						</p>

						{platformCategories && platformCategories.length > 0 ? (
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
								{platformCategories.map((category) => (
									<div
										key={category.title}
										onClick={() => handlePlatformCategoryToggle(category.title)}
										className={`p-3 border rounded-lg cursor-pointer transition-all ${
											tempSelectedCategories.includes(category.title)
												? 'border-blue-500 bg-blue-50'
												: 'border-gray-200 hover:border-gray-300'
										}`}>
										<div className="flex items-center gap-2">
											<input
												type="checkbox"
												checked={tempSelectedCategories.includes(
													category.title
												)}
												readOnly
												className="rounded"
											/>
											<div>
												<h4 className="font-medium">{category.title}</h4>
												<p className="text-sm text-gray-600 line-clamp-2">
													{category.description}
												</p>
											</div>
										</div>
									</div>
								))}
							</div>
						) : (
							<p className="text-sm text-gray-500">
								No platform categories available
							</p>
						)}
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={handleCloseSelectionDialog}>
							Cancel
						</Button>
						<Button
							onClick={handleSaveCategorySelection}
							disabled={updatingSelection}>
							{updatingSelection ? 'Saving...' : 'Save Selection'}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Add/Edit Category Dialog */}
			<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
				<DialogContent className="max-w-lg">
					<DialogHeader>
						<DialogTitle>
							{isEditMode ? 'Edit Category' : 'Add New Category'}
						</DialogTitle>
					</DialogHeader>
					<div className="space-y-4">
						{formError && (
							<div className="rounded-md bg-red-50 p-4">
								<div className="flex">
									<AlertCircle className="h-5 w-5 text-red-400" />
									<div className="ml-3">
										<p className="text-sm text-red-800">{formError}</p>
									</div>
								</div>
							</div>
						)}

						<div>
							<Label htmlFor="title">Category Title</Label>
							<Input
								id="title"
								value={categoryData.title}
								onChange={(e) =>
									setCategoryData({ ...categoryData, title: e.target.value })
								}
								placeholder="Enter category title"
							/>
						</div>

						<div>
							<Label htmlFor="description">Description</Label>
							<Textarea
								id="description"
								value={categoryData.description}
								onChange={(e) =>
									setCategoryData({
										...categoryData,
										description: e.target.value,
									})
								}
								placeholder="Enter category description"
								rows={3}
							/>
						</div>

						<div>
							<Label htmlFor="type">Category Type</Label>
							<Select
								value={categoryData.type}
								onValueChange={(value) =>
									setCategoryData({ ...categoryData, type: value })
								}>
								<SelectTrigger>
									<SelectValue placeholder="Select category type" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="room">Room</SelectItem>
									<SelectItem value="style">Style</SelectItem>
									<SelectItem value="service">Service</SelectItem>
									<SelectItem value="other">Other</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div>
							<Label htmlFor="image">Category Image</Label>
							<div className="mt-1">
								<input
									ref={fileInputRef}
									type="file"
									accept="image/*"
									onChange={handleImageUpload}
									className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
								/>
								{imagePreview && (
									<div className="mt-2 relative">
										<img
											src={imagePreview}
											alt="Preview"
											className="h-20 w-20 object-cover rounded-md"
										/>
										<Button
											type="button"
											variant="destructive"
											size="sm"
											className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
											onClick={handleRemoveImage}>
											<X className="h-3 w-3" />
										</Button>
									</div>
								)}
							</div>
						</div>

						<div className="flex items-center space-x-2">
							<input
								type="checkbox"
								id="isActive"
								checked={categoryData.isActive}
								onChange={(e) =>
									setCategoryData({
										...categoryData,
										isActive: e.target.checked,
									})
								}
								className="rounded"
							/>
							<Label htmlFor="isActive">Active</Label>
						</div>
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={handleCloseDialog}>
							Cancel
						</Button>
						<Button
							onClick={handleSubmitCategory}
							disabled={creatingCategory || updatingCategory}>
							{creatingCategory || updatingCategory
								? 'Saving...'
								: isEditMode
								? 'Update Category'
								: 'Create Category'}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
};

export default AddCategory;
