// src/pages/ListCategories.jsx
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
	AlertCircle,
	Edit,
	Eye,
	Filter,
	Globe,
	Lock,
	Package,
	Palette,
	Plus,
	RefreshCw,
	Search,
	Settings, // ✅ Fixed: Added missing import
	Trash2,
	Upload,
	Users,
	X,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

// ✅ RTK Query hooks (same as working components)
import {
	useCreateVendorCategoryMutation,
	useDeleteVendorCategoryMutation,
	useGetVendorAvailableCategoriesQuery,
	useGetVendorProfileQuery,
	useGetVendorSelectedCategoriesQuery,
	useUpdateVendorCategoryMutation,
} from '../store/api';

const ListCategories = () => {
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

	// ✅ RTK Query mutations
	const [deleteVendorCategory, { isLoading: deletingCategory }] =
		useDeleteVendorCategoryMutation();
	const [updateVendorCategory, { isLoading: updatingCategory }] =
		useUpdateVendorCategoryMutation();
	const [createVendorCategory, { isLoading: creatingCategory }] =
		useCreateVendorCategoryMutation();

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

	// ✅ Get only vendor's registered categories (selected platform + custom)
	const vendorRegisteredCategories = useMemo(() => {
		// Selected platform categories
		const selectedPlatformCategories = platformCategories
			.filter((cat) => selectedCategories.includes(cat.title))
			.map((cat) => ({
				...cat,
				registrationType: 'selected',
				isEditable: false,
				isDeletable: false,
			}));

		// Custom vendor categories
		const customCategories = vendorCategories.map((cat) => ({
			...cat,
			registrationType: 'custom',
			isEditable: true,
			isDeletable: true,
		}));

		return [...selectedPlatformCategories, ...customCategories];
	}, [platformCategories, vendorCategories, selectedCategories]);

	// Local state
	const [searchQuery, setSearchQuery] = useState('');
	const [selectedTab, setSelectedTab] = useState('all');
	const [categoryType, setCategoryType] = useState('all'); // 'all', 'selected', 'custom'
	const [sortBy, setSortBy] = useState('newest');
	const [deleting, setDeleting] = useState({});
	const [refreshing, setRefreshing] = useState(false);
	const [notification, setNotification] = useState(null);

	// ✅ Category Detail/Edit Dialog State
	const [selectedCategory, setSelectedCategory] = useState(null);
	const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const [editFormData, setEditFormData] = useState({
		title: '',
		description: '',
		type: 'room',
		isActive: true,
		image: null,
	});
	const [imagePreview, setImagePreview] = useState(null);
	const [formError, setFormError] = useState('');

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

	// Get filtered categories based on type filter
	const getFilteredCategoriesByType = () => {
		switch (categoryType) {
			case 'selected':
				return vendorRegisteredCategories.filter(
					(cat) => cat.registrationType === 'selected'
				);
			case 'custom':
				return vendorRegisteredCategories.filter(
					(cat) => cat.registrationType === 'custom'
				);
			default:
				return vendorRegisteredCategories;
		}
	};

	// Enhanced filtering logic
	const filteredCategories = getFilteredCategoriesByType().filter(
		(category) => {
			const matchesSearch =
				category.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
				category.description
					?.toLowerCase()
					.includes(searchQuery.toLowerCase()) ||
				category.type?.toLowerCase().includes(searchQuery.toLowerCase());

			const matchesTab =
				selectedTab === 'all' ||
				category.type?.toLowerCase() === selectedTab.toLowerCase();

			return matchesSearch && matchesTab;
		}
	);

	// Enhanced sorting logic
	const sortedCategories = [...filteredCategories].sort((a, b) => {
		switch (sortBy) {
			case 'newest':
				return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
			case 'oldest':
				return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
			case 'name':
				return (a.title || '').localeCompare(b.title || '');
			case 'type':
				return (a.type || '').localeCompare(b.type || '');
			default:
				return 0;
		}
	});

	// Enhanced category stats calculation
	const categoryStats = {
		total: vendorRegisteredCategories.length,
		selected: vendorRegisteredCategories.filter(
			(cat) => cat.registrationType === 'selected'
		).length,
		custom: vendorRegisteredCategories.filter(
			(cat) => cat.registrationType === 'custom'
		).length,
		room: vendorRegisteredCategories.filter((cat) => cat.type === 'room')
			.length,
		service: vendorRegisteredCategories.filter((cat) => cat.type === 'service')
			.length,
	};

	// ====================== CRUD OPERATIONS ======================

	// ✅ View Category Details
	const handleViewCategory = (category) => {
		setSelectedCategory(category);
		setIsDetailDialogOpen(true);
	};

	// ✅ Edit Category
	const handleEditCategory = (category) => {
		if (category.registrationType !== 'custom') {
			addNotification({
				type: 'error',
				message: 'Only custom categories can be edited',
				duration: 5000,
			});
			return;
		}

		setSelectedCategory(category);
		setEditFormData({
			title: category.title || '',
			description: category.description || '',
			type: category.type || 'room',
			isActive: category.isActive !== false,
			image: null,
		});
		setImagePreview(category.imageUrl || null);
		setIsEditDialogOpen(true);
	};

	// ✅ Update Category
	const handleUpdateCategory = async () => {
		if (!editFormData.title.trim()) {
			setFormError('Please enter a category title');
			return;
		}

		if (!editFormData.description.trim()) {
			setFormError('Please enter a category description');
			return;
		}

		try {
			setFormError('');
			await updateVendorCategory({
				categoryId: selectedCategory._id,
				categoryData: editFormData,
				image: editFormData.image,
			}).unwrap();

			addNotification({
				type: 'success',
				message: 'Category updated successfully',
				duration: 3000,
			});

			setIsEditDialogOpen(false);
			setSelectedCategory(null);
			refetchCategories();
		} catch (error) {
			console.error('Failed to update category:', error);
			setFormError(
				error.data?.message || 'Failed to update category. Please try again.'
			);
		}
	};

	// ✅ Delete Category
	const handleDeleteCategory = async (category) => {
		if (category.registrationType !== 'custom') {
			addNotification({
				type: 'error',
				message: 'Only custom categories can be deleted',
				duration: 5000,
			});
			return;
		}

		if (
			!window.confirm(
				'Are you sure you want to delete this custom category? This action cannot be undone.'
			)
		) {
			return;
		}

		try {
			setDeleting((prev) => ({ ...prev, [category._id]: true }));
			await deleteVendorCategory(category._id).unwrap();

			addNotification({
				type: 'success',
				message: 'Category deleted successfully',
				duration: 3000,
			});

			refetchCategories();
		} catch (error) {
			console.error('Failed to delete category:', error);
			addNotification({
				type: 'error',
				message:
					error.data?.message || 'Failed to delete category. Please try again.',
				duration: 5000,
			});
		} finally {
			setDeleting((prev) => ({ ...prev, [category._id]: false }));
		}
	};

	// ✅ Handle Image Upload in Edit Form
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

			setEditFormData({ ...editFormData, image: file });
			setFormError('');

			// Create image preview
			const reader = new FileReader();
			reader.onload = (e) => {
				setImagePreview(e.target.result);
			};
			reader.readAsDataURL(file);
		}
	};

	// ✅ Remove Image
	const handleRemoveImage = () => {
		setEditFormData({ ...editFormData, image: null });
		setImagePreview(null);
		if (fileInputRef.current) {
			fileInputRef.current.value = '';
		}
	};

	// Handle add category
	const handleAddCategory = () => {
		navigate('/vendor/add-category');
	};

	// Handle manage categories
	const handleManageCategories = () => {
		navigate('/vendor/add-category');
	};

	// Handle refresh
	const handleRefresh = async () => {
		setRefreshing(true);
		try {
			await Promise.all([refetchCategories(), refetchSelected()]);
			addNotification({
				type: 'success',
				message: 'Categories refreshed successfully',
				duration: 3000,
			});
		} catch (error) {
			console.error('Failed to refresh categories:', error);
			addNotification({
				type: 'error',
				message: 'Failed to refresh categories',
				duration: 5000,
			});
		} finally {
			setRefreshing(false);
		}
	};

	// Get category ownership display
	const getCategoryOwnership = (category) => {
		if (category.registrationType === 'selected') {
			return {
				type: 'selected',
				label: 'Selected Platform Category',
				icon: Globe,
				color: 'text-blue-600',
				bgColor: 'bg-blue-50',
				description: 'Platform category you selected',
			};
		}

		return {
			type: 'custom',
			label: 'Your Custom Category',
			icon: Lock,
			color: 'text-green-600',
			bgColor: 'bg-green-50',
			description: 'Created by you',
		};
	};

	// ====================== RENDER CONDITIONS ======================

	// Authentication check
	if (!isAuthenticated) {
		return (
			<div className="space-y-6">
				<div className="text-center py-8">
					<AlertCircle className="w-12 h-12 mx-auto text-red-500 mb-4" />
					<h2 className="text-xl font-semibold text-gray-900 mb-2">
						Authentication Required
					</h2>
					<p className="text-gray-600 mb-4">
						Please log in to view your categories
					</p>
					<Button
						onClick={() => navigate('/login')}
						className="w-full max-w-xs">
						Go to Login
					</Button>
				</div>
			</div>
		);
	}

	// Loading state
	const isLoading = vendorLoading || categoriesLoading || selectedLoading;
	if (isLoading) {
		return (
			<div className="space-y-6">
				<div className="text-center py-8">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
					<p className="mt-4 text-gray-600">Loading your categories...</p>
				</div>
			</div>
		);
	}

	// ====================== MAIN RENDER ======================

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
					<h1 className="text-2xl font-bold text-gray-900">Your Categories</h1>
					<p className="text-gray-600 mt-1">
						Manage categories you've selected and created. Only your registered
						categories are shown.
					</p>
				</div>
				<div className="flex space-x-3">
					<Button
						variant="outline"
						size="sm"
						onClick={handleRefresh}
						disabled={refreshing}>
						{refreshing ? (
							<RefreshCw className="w-4 h-4 mr-2 animate-spin" />
						) : (
							<RefreshCw className="w-4 h-4 mr-2" />
						)}
						Refresh
					</Button>
					<Button variant="outline" onClick={handleManageCategories}>
						<Settings className="w-4 h-4 mr-2" />
						Manage Categories
					</Button>
					<Button onClick={handleAddCategory}>
						<Plus className="w-4 h-4 mr-2" />
						Add Custom Category
					</Button>
				</div>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-5 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Total Registered</p>
								<p className="text-2xl font-bold">{categoryStats.total}</p>
							</div>
							<Palette className="w-8 h-8 text-blue-600" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Selected Platform</p>
								<p className="text-2xl font-bold">{categoryStats.selected}</p>
							</div>
							<Globe className="w-8 h-8 text-blue-600" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Custom Categories</p>
								<p className="text-2xl font-bold">{categoryStats.custom}</p>
							</div>
							<Lock className="w-8 h-8 text-green-600" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Room Types</p>
								<p className="text-2xl font-bold">{categoryStats.room}</p>
							</div>
							<Package className="w-8 h-8 text-orange-600" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Services</p>
								<p className="text-2xl font-bold">{categoryStats.service}</p>
							</div>
							<Filter className="w-8 h-8 text-red-600" />
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Search and Filters */}
			<div className="flex items-center justify-between space-x-4">
				<div className="relative flex-1">
					<Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
					<Input
						type="text"
						placeholder="Search your categories..."
						className="pl-10"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
					/>
				</div>
				<div className="flex items-center space-x-2">
					<select
						value={categoryType}
						onChange={(e) => setCategoryType(e.target.value)}
						className="px-3 py-2 border rounded-md text-sm">
						<option value="all">All Registered</option>
						<option value="selected">Selected Platform</option>
						<option value="custom">Custom Only</option>
					</select>
					<select
						value={sortBy}
						onChange={(e) => setSortBy(e.target.value)}
						className="px-3 py-2 border rounded-md text-sm">
						<option value="newest">Newest First</option>
						<option value="oldest">Oldest First</option>
						<option value="name">Name A-Z</option>
						<option value="type">Type</option>
					</select>
				</div>
			</div>

			{/* Categories Content */}
			<Tabs value={selectedTab} onValueChange={setSelectedTab}>
				<TabsList>
					<TabsTrigger value="all">All Types</TabsTrigger>
					<TabsTrigger value="room">Room</TabsTrigger>
					<TabsTrigger value="service">Service</TabsTrigger>
					<TabsTrigger value="style">Style</TabsTrigger>
				</TabsList>

				<TabsContent value={selectedTab} className="space-y-4">
					{sortedCategories.length === 0 ? (
						<div className="text-center py-12">
							<Palette className="w-12 h-12 mx-auto text-gray-400 mb-4" />
							<h3 className="text-lg font-medium text-gray-900 mb-2">
								No registered categories found
							</h3>
							<p className="text-gray-500 mb-6">
								{searchQuery || selectedTab !== 'all' || categoryType !== 'all'
									? 'No categories found matching your criteria.'
									: "You haven't registered any categories yet. Select platform categories or create custom ones."}
							</p>
							{!searchQuery &&
								selectedTab === 'all' &&
								categoryType === 'all' && (
									<div className="flex justify-center gap-3">
										<Button variant="outline" onClick={handleManageCategories}>
											<Globe className="w-4 h-4 mr-2" />
											Select Platform Categories
										</Button>
										<Button onClick={handleAddCategory}>
											<Plus className="w-4 h-4 mr-2" />
											Create Custom Category
										</Button>
									</div>
								)}
						</div>
					) : (
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
							{sortedCategories.map((category) => {
								const ownership = getCategoryOwnership(category);
								const canEdit = category.isEditable;
								const canDelete = category.isDeletable;

								return (
									<Card
										key={category._id || category.id}
										className="hover:shadow-md transition-shadow">
										<CardHeader className="pb-3">
											<div className="flex items-start justify-between">
												<div className="flex-1">
													<div className="flex items-center gap-2 mb-1">
														<h3 className="font-semibold text-gray-900">
															{category.title ||
																category.name ||
																'Untitled Category'}
														</h3>
														<ownership.icon
															className={`w-4 h-4 ${ownership.color}`}
														/>
													</div>
													<p className="text-sm text-gray-500">
														{ownership.label}
													</p>
													<p className="text-xs text-gray-400 mt-1">
														Created: {formatDate(category.createdAt)}
													</p>
													{category.productCount !== undefined && (
														<p className="text-xs text-gray-600 mt-1">
															{category.productCount} products
														</p>
													)}
												</div>
												<div className="flex items-center space-x-1">
													{/* ✅ View Details Button */}
													<Button
														variant="ghost"
														size="sm"
														onClick={() => handleViewCategory(category)}
														className="text-blue-600 hover:text-blue-700">
														<Eye className="w-4 h-4" />
													</Button>
													{canEdit && (
														<Button
															variant="ghost"
															size="sm"
															onClick={() => handleEditCategory(category)}
															className="text-green-600 hover:text-green-700">
															<Edit className="w-4 h-4" />
														</Button>
													)}
													{canDelete && (
														<Button
															variant="ghost"
															size="sm"
															onClick={() => handleDeleteCategory(category)}
															disabled={deleting[category._id]}
															className="text-red-600 hover:text-red-700">
															{deleting[category._id] ? (
																<RefreshCw className="w-4 h-4 animate-spin" />
															) : (
																<Trash2 className="w-4 h-4" />
															)}
														</Button>
													)}
												</div>
											</div>
										</CardHeader>
										<CardContent>
											{category.imageUrl && (
												<div className="w-full h-32 mb-3 rounded-lg overflow-hidden bg-gray-100">
													<img
														src={category.imageUrl}
														alt={category.title}
														className="w-full h-full object-cover"
														onError={(e) => {
															e.target.style.display = 'none';
														}}
													/>
												</div>
											)}
											<p className="text-sm text-gray-600 mb-3">
												{category.description || 'No description available'}
											</p>
											<div className="flex flex-wrap gap-2">
												<Badge
													variant={
														ownership.type === 'selected'
															? 'default'
															: 'secondary'
													}
													className="text-xs">
													{ownership.type === 'selected'
														? 'Platform'
														: 'Custom'}
												</Badge>
												{category.type && (
													<Badge variant="outline" className="text-xs">
														{category.type}
													</Badge>
												)}
												<Badge
													variant={
														category.isActive !== false
															? 'default'
															: 'secondary'
													}
													className="text-xs">
													{category.isActive !== false ? 'Active' : 'Inactive'}
												</Badge>
											</div>
										</CardContent>
									</Card>
								);
							})}
						</div>
					)}
				</TabsContent>
			</Tabs>

			{/* ✅ Category Details Dialog */}
			<Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
				<DialogContent className="sm:max-w-[600px]">
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2">
							{selectedCategory &&
								(() => {
									const OwnershipIcon =
										getCategoryOwnership(selectedCategory).icon;
									return OwnershipIcon ? (
										<OwnershipIcon
											className={`w-5 h-5 ${
												getCategoryOwnership(selectedCategory).color
											}`}
										/>
									) : null;
								})()}
							{selectedCategory?.title}
						</DialogTitle>
					</DialogHeader>

					{selectedCategory && (
						<div className="space-y-4">
							{/* Category Image */}
							{selectedCategory.imageUrl && (
								<div className="w-full h-48 rounded-lg overflow-hidden bg-gray-100">
									<img
										src={selectedCategory.imageUrl}
										alt={selectedCategory.title}
										className="w-full h-full object-cover"
									/>
								</div>
							)}

							{/* Category Details */}
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label className="text-sm font-medium text-gray-700">
										Category Type
									</Label>
									<p className="text-sm text-gray-900 mt-1">
										{selectedCategory.type || 'N/A'}
									</p>
								</div>
								<div>
									<Label className="text-sm font-medium text-gray-700">
										Status
									</Label>
									<p className="text-sm text-gray-900 mt-1">
										{selectedCategory.isActive !== false
											? 'Active'
											: 'Inactive'}
									</p>
								</div>
								<div>
									<Label className="text-sm font-medium text-gray-700">
										Source
									</Label>
									<p className="text-sm text-gray-900 mt-1">
										{getCategoryOwnership(selectedCategory).label}
									</p>
								</div>
								<div>
									<Label className="text-sm font-medium text-gray-700">
										Created Date
									</Label>
									<p className="text-sm text-gray-900 mt-1">
										{formatDate(selectedCategory.createdAt)}
									</p>
								</div>
							</div>

							{/* Description */}
							<div>
								<Label className="text-sm font-medium text-gray-700">
									Description
								</Label>
								<p className="text-sm text-gray-900 mt-1 bg-gray-50 p-3 rounded-md">
									{selectedCategory.description || 'No description available'}
								</p>
							</div>

							{/* Product Count */}
							{selectedCategory.productCount !== undefined && (
								<div>
									<Label className="text-sm font-medium text-gray-700">
										Products Using This Category
									</Label>
									<p className="text-sm text-gray-900 mt-1">
										{selectedCategory.productCount} products
									</p>
								</div>
							)}
						</div>
					)}

					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setIsDetailDialogOpen(false)}>
							Close
						</Button>
						{selectedCategory?.isEditable && (
							<Button
								onClick={() => {
									setIsDetailDialogOpen(false);
									handleEditCategory(selectedCategory);
								}}>
								<Edit className="w-4 h-4 mr-2" />
								Edit Category
							</Button>
						)}
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* ✅ Edit Category Dialog */}
			<Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
				<DialogContent className="sm:max-w-[600px]">
					<DialogHeader>
						<DialogTitle>Edit Category</DialogTitle>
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
						{/* Title */}
						<div className="space-y-2">
							<Label htmlFor="edit-title" className="text-sm font-medium">
								Category Title *
							</Label>
							<Input
								id="edit-title"
								value={editFormData.title}
								onChange={(e) =>
									setEditFormData({ ...editFormData, title: e.target.value })
								}
								placeholder="Enter category title"
							/>
						</div>

						{/* Description */}
						<div className="space-y-2">
							<Label htmlFor="edit-description" className="text-sm font-medium">
								Description *
							</Label>
							<Textarea
								id="edit-description"
								value={editFormData.description}
								onChange={(e) =>
									setEditFormData({
										...editFormData,
										description: e.target.value,
									})
								}
								placeholder="Enter category description"
								rows={3}
							/>
						</div>

						{/* Type */}
						<div className="space-y-2">
							<Label htmlFor="edit-type" className="text-sm font-medium">
								Category Type
							</Label>
							<Select
								value={editFormData.type}
								onValueChange={(value) =>
									setEditFormData({ ...editFormData, type: value })
								}>
								<SelectTrigger>
									<SelectValue placeholder="Select category type" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="room">Room</SelectItem>
									<SelectItem value="style">Style</SelectItem>
									<SelectItem value="service">Service</SelectItem>
									<SelectItem value="product">Product</SelectItem>
								</SelectContent>
							</Select>
						</div>

						{/* Image Upload */}
						<div className="space-y-2">
							<Label htmlFor="edit-image" className="text-sm font-medium">
								Category Image
							</Label>
							<div className="space-y-3">
								<div className="flex items-center space-x-2">
									<Input
										ref={fileInputRef}
										id="edit-image"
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
											<X className="w-3 h-3" />
										</Button>
									</div>
								)}
							</div>
						</div>

						{/* Active Status */}
						<div className="flex items-center space-x-2">
							<input
								id="edit-isActive"
								type="checkbox"
								checked={editFormData.isActive}
								onChange={(e) =>
									setEditFormData({
										...editFormData,
										isActive: e.target.checked,
									})
								}
								className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
							/>
							<Label htmlFor="edit-isActive" className="text-sm font-medium">
								Category is active and visible
							</Label>
						</div>
					</div>

					<DialogFooter className="gap-3">
						<Button
							variant="outline"
							onClick={() => {
								setIsEditDialogOpen(false);
								setFormError('');
								setImagePreview(null);
							}}
							disabled={updatingCategory}>
							Cancel
						</Button>
						<Button onClick={handleUpdateCategory} disabled={updatingCategory}>
							{updatingCategory ? (
								<>
									<RefreshCw className="w-4 h-4 mr-2 animate-spin" />
									Updating...
								</>
							) : (
								'Update Category'
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
};

export default ListCategories;
