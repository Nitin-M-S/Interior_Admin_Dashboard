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
	ArrowLeft,
	CheckCircle,
	Edit,
	Eye,
	Globe,
	Lock,
	Mail,
	MapPin,
	Package,
	Phone,
	Plus,
	RefreshCw,
	Search,
	Star,
	Trash2,
	User,
	Users,
	X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

// ✅ FIXED: Remove the vendor mutation import
import {
	useAdminCreateCategoryMutation,
	useAdminDeleteCategoryMutation,
	useAdminGetCategoriesWithVendorQuery,
	useAdminGetVendorCategoriesQuery,
	useAdminUpdateCategoryMutation,
	useAdminUpdateVendorCategoriesMutation, // ✅ Keep only admin mutation
	useGetAllVendorsQuery,
} from '../store/api';

const AdminCategoryManagement = () => {
	const { isAuthenticated, admin } = useSelector((state) => state.auth);

	// ✅ CATEGORY-ONLY State management
	const [activeTab, setActiveTab] = useState('all-categories');
	const [selectedVendor, setSelectedVendor] = useState(null);
	const [searchCategory, setSearchCategory] = useState('');
	const [searchVendor, setSearchVendor] = useState('');
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [isViewModalOpen, setIsViewModalOpen] = useState(false);
	const [isEditMode, setIsEditMode] = useState(false);
	const [editingCategory, setEditingCategory] = useState(null);
	const [viewingCategory, setViewingCategory] = useState(null);
	const [notification, setNotification] = useState(null);
	const [selectedImage, setSelectedImage] = useState(null);
	const [imagePreview, setImagePreview] = useState(null);

	// ✅ CATEGORY-ONLY Form data
	const [categoryData, setCategoryData] = useState({
		title: '',
		description: '',
		type: 'room',
		isActive: true,
		image: null,
	});

	// ✅ FIXED: Use the correct admin endpoints
	const {
		data: categoriesRes,
		refetch: refetchCategories,
		isLoading: categoriesLoading,
	} = useAdminGetCategoriesWithVendorQuery();

	const { data: vendorsRes, isLoading: vendorsLoading } =
		useGetAllVendorsQuery();

	// ✅ FIXED: Use admin endpoint for vendor categories
	const { data: vendorCategoriesRes, refetch: refetchVendorCategories } =
		useAdminGetVendorCategoriesQuery(selectedVendor?._id, {
			skip: !selectedVendor,
		});

	// ✅ FIXED: Use admin mutation instead of vendor mutation
	const [updateVendorCategories] = useAdminUpdateVendorCategoriesMutation();
	const [createCategory] = useAdminCreateCategoryMutation();
	const [updateCategory] = useAdminUpdateCategoryMutation();
	const [deleteCategory] = useAdminDeleteCategoryMutation();

	// ✅ FIXED: Process data from new endpoint
	const vendors = useMemo(() => vendorsRes?.data?.vendors || [], [vendorsRes]);
	const allCategories = useMemo(
		() => categoriesRes?.data || [],
		[categoriesRes]
	);
	const vendorCategories = useMemo(
		() => vendorCategoriesRes?.data || [],
		[vendorCategoriesRes]
	);

	// ✅ Filter vendors based on search
	const filteredVendors = useMemo(
		() =>
			vendors.filter(
				(vendor) =>
					vendor.name.toLowerCase().includes(searchVendor.toLowerCase()) ||
					vendor.email.toLowerCase().includes(searchVendor.toLowerCase()) ||
					(vendor.professionType &&
						vendor.professionType
							.toLowerCase()
							.includes(searchVendor.toLowerCase()))
			),
		[vendors, searchVendor]
	);

	// ✅ CATEGORY-ONLY Filter with vendor name support
	const filteredCategories = useMemo(
		() =>
			allCategories.filter(
				(category) =>
					category.title.toLowerCase().includes(searchCategory.toLowerCase()) ||
					category.description
						.toLowerCase()
						.includes(searchCategory.toLowerCase()) ||
					(category.vendorName &&
						category.vendorName
							.toLowerCase()
							.includes(searchCategory.toLowerCase()))
			),
		[allCategories, searchCategory]
	);

	// Notification helper
	const addNotification = (notif) => {
		setNotification(notif);
		setTimeout(() => setNotification(null), notif.duration || 3000);
	};

	// ✅ Handle vendor selection (NO NAVIGATION ISSUES)
	const handleVendorSelect = (vendor) => {
		setSelectedVendor(vendor);
		setSearchVendor('');
	};

	// ✅ Handle back to vendor list
	const handleBackToVendorList = () => {
		setSelectedVendor(null);
	};

	// ✅ CATEGORY-ONLY Image upload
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
			setCategoryData({ ...categoryData, image: file });

			const reader = new FileReader();
			reader.onload = (e) => {
				setImagePreview(e.target.result);
			};
			reader.readAsDataURL(file);
		}
	};

	// ✅ FIXED: Category submit with proper FormData handling
	const handleCategorySubmit = async () => {
		if (!categoryData.title.trim() || !categoryData.description.trim()) {
			addNotification({
				type: 'error',
				message: 'Please fill in all required fields',
				duration: 5000,
			});
			return;
		}

		try {
			if (isEditMode && editingCategory) {
				// ✅ FIXED: Use FormData for updates
				const formData = new FormData();
				formData.append('title', categoryData.title);
				formData.append('description', categoryData.description);
				formData.append('type', categoryData.type);
				formData.append('isActive', categoryData.isActive);
				if (selectedImage) formData.append('image', selectedImage);

				await updateCategory({
					categoryId: editingCategory._id,
					formData,
				}).unwrap();

				addNotification({
					type: 'success',
					message: 'Category updated successfully',
					duration: 3000,
				});
			} else {
				// Create uses the existing structure
				await createCategory({
					categoryData,
					image: selectedImage,
				}).unwrap();

				addNotification({
					type: 'success',
					message: 'Category created successfully',
					duration: 3000,
				});
			}

			resetForm();
			setIsDialogOpen(false);
			refetchCategories();
		} catch (error) {
			addNotification({
				type: 'error',
				message: error.data?.message || 'Failed to save category',
				duration: 5000,
			});
		}
	};

	// ✅ CATEGORY-ONLY Delete
	const handleDeleteCategory = async (categoryId) => {
		if (!window.confirm('Are you sure you want to delete this category?'))
			return;

		try {
			await deleteCategory(categoryId).unwrap();
			addNotification({
				type: 'success',
				message: 'Category deleted successfully',
				duration: 3000,
			});
			refetchCategories();
		} catch (error) {
			addNotification({
				type: 'error',
				message: error.data?.message || 'Failed to delete category',
				duration: 5000,
			});
		}
	};

	// ✅ CATEGORY-ONLY Edit
	const handleEditCategory = (category) => {
		setEditingCategory(category);
		setIsEditMode(true);
		setCategoryData({
			title: category.title || '',
			description: category.description || '',
			type: category.type || 'room',
			isActive: category.isActive !== false,
			image: null,
		});
		if (category.imageUrl || category.processedImageUrl) {
			setImagePreview(category.processedImageUrl || category.imageUrl);
		}
		setIsDialogOpen(true);
	};

	// ✅ View category details
	const handleViewCategory = (category) => {
		setViewingCategory(category);
		setIsViewModalOpen(true);
	};

	// ✅ FIXED: Vendor category management with correct parameters
	const handleAssignCategoryToVendor = async (categoryTitle) => {
		if (!selectedVendor) return;

		try {
			const currentCategories = vendorCategories.map((cat) => cat.title || cat);
			const updatedCategories = [...currentCategories, categoryTitle];

			// ✅ FIXED: Use correct parameter structure for admin endpoint
			await updateVendorCategories({
				vendorId: selectedVendor._id,
				categories: updatedCategories, // Use 'categories' not 'selectedCategories'
			}).unwrap();

			addNotification({
				type: 'success',
				message: `Category "${categoryTitle}" assigned to ${selectedVendor.name}`,
				duration: 3000,
			});

			refetchVendorCategories();
		} catch (error) {
			addNotification({
				type: 'error',
				message: error.data?.message || 'Failed to assign category',
				duration: 5000,
			});
		}
	};

	const handleRemoveCategoryFromVendor = async (categoryTitle) => {
		if (!selectedVendor) return;

		try {
			const currentCategories = vendorCategories.map((cat) => cat.title || cat);
			const updatedCategories = currentCategories.filter(
				(cat) => cat !== categoryTitle
			);

			// ✅ FIXED: Use correct parameter structure for admin endpoint
			await updateVendorCategories({
				vendorId: selectedVendor._id,
				categories: updatedCategories, // Use 'categories' not 'selectedCategories'
			}).unwrap();

			addNotification({
				type: 'success',
				message: `Category "${categoryTitle}" removed from ${selectedVendor.name}`,
				duration: 3000,
			});

			refetchVendorCategories();
		} catch (error) {
			addNotification({
				type: 'error',
				message: error.data?.message || 'Failed to remove category',
				duration: 5000,
			});
		}
	};

	// ✅ CATEGORY-ONLY Reset form
	const resetForm = () => {
		setCategoryData({
			title: '',
			description: '',
			type: 'room',
			isActive: true,
			image: null,
		});
		setSelectedImage(null);
		setImagePreview(null);
		setIsEditMode(false);
		setEditingCategory(null);
	};

	// Authentication check
	if (!isAuthenticated || !admin) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-center">
					<AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
					<p className="text-lg font-medium">Access Denied</p>
					<p className="text-gray-600">
						Please log in as an admin to access this page
					</p>
				</div>
			</div>
		);
	}

	// ✅ Loading state
	if (categoriesLoading || vendorsLoading) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-center">
					<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4" />
					<p className="text-gray-600">Loading...</p>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex justify-between items-center">
				<div>
					<h1 className="text-2xl font-bold">Category Management</h1>
					<p className="text-gray-600">
						Manage platform categories and vendor category assignments
					</p>
				</div>
				<Button onClick={() => setIsDialogOpen(true)}>
					<Plus className="h-4 w-4 mr-2" />
					Add Category
				</Button>
			</div>

			{/* Notification */}
			{notification && (
				<div
					className={`p-4 rounded-lg ${
						notification.type === 'success'
							? 'bg-green-50 text-green-800'
							: 'bg-red-50 text-red-800'
					}`}>
					<div className="flex items-center space-x-2">
						{notification.type === 'success' ? (
							<CheckCircle className="h-5 w-5" />
						) : (
							<AlertCircle className="h-5 w-5" />
						)}
						<p>{notification.message}</p>
					</div>
				</div>
			)}

			{/* Tabs */}
			<Tabs value={activeTab} onValueChange={setActiveTab}>
				<TabsList className="grid w-full grid-cols-2">
					<TabsTrigger value="all-categories">All Categories</TabsTrigger>
					<TabsTrigger value="vendor-categories">Vendor Categories</TabsTrigger>
				</TabsList>

				{/* All Categories Tab */}
				<TabsContent value="all-categories" className="space-y-6">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								<span>All Categories ({filteredCategories.length})</span>
								<div className="flex items-center space-x-2">
									<div className="flex items-center space-x-2">
										<Search className="h-4 w-4 text-gray-400" />
										<Input
											placeholder="Search categories..."
											value={searchCategory}
											onChange={(e) => setSearchCategory(e.target.value)}
											className="w-64"
										/>
									</div>
									<Button onClick={refetchCategories}>
										<RefreshCw className="h-4 w-4 mr-2" />
										Refresh
									</Button>
									<Button onClick={() => setIsDialogOpen(true)}>
										<Plus className="h-4 w-4 mr-2" />
										Add Category
									</Button>
								</div>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-3">
								{filteredCategories.map((category) => (
									<div
										key={category._id}
										className="flex items-center justify-between p-4 border rounded-lg">
										<div className="flex-1">
											<div className="flex items-center space-x-2">
												<span className="font-medium">{category.title}</span>
												<Badge
													variant={
														category.categoryType === 'platform'
															? 'default'
															: 'secondary'
													}>
													{category.categoryType === 'platform' ? (
														<>
															<Globe className="h-3 w-3 mr-1" /> Platform
														</>
													) : (
														<>
															<Lock className="h-3 w-3 mr-1" /> Custom
														</>
													)}
												</Badge>
												<Badge
													variant={category.isActive ? 'default' : 'secondary'}>
													{category.isActive ? 'Active' : 'Inactive'}
												</Badge>
											</div>
											<p className="text-sm text-gray-600 mt-1">
												{category.description}
											</p>
											{category.categoryType === 'vendor' &&
												category.vendorName && (
													<p className="text-xs text-gray-500 mt-1">
														<Users className="h-3 w-3 inline mr-1" />
														Vendor: {category.vendorName}
													</p>
												)}
											<div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
												<span>
													Created:{' '}
													{new Date(category.createdAt).toLocaleDateString()}
												</span>
												<span>Products: {category.designs || 0}</span>
											</div>
										</div>
										<div className="flex space-x-2">
											<Button
												size="sm"
												variant="outline"
												onClick={() => handleEditCategory(category)}>
												<Edit className="h-4 w-4" />
											</Button>
											<Button
												size="sm"
												variant="outline"
												onClick={() => handleViewCategory(category)}>
												<Eye className="h-4 w-4" />
											</Button>
											<Button
												size="sm"
												variant="destructive"
												onClick={() => handleDeleteCategory(category._id)}>
												<Trash2 className="h-4 w-4" />
											</Button>
										</div>
									</div>
								))}
								{filteredCategories.length === 0 && (
									<div className="text-center py-8 text-gray-500">
										<p>No categories found</p>
									</div>
								)}
							</div>
						</CardContent>
					</Card>
				</TabsContent>

				{/* Vendor Categories Tab */}
				<TabsContent value="vendor-categories" className="space-y-6">
					{!selectedVendor ? (
						// Vendor List View
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center justify-between">
									<span>Select Vendor ({filteredVendors.length})</span>
									<div className="flex items-center space-x-2">
										<Search className="h-4 w-4 text-gray-400" />
										<Input
											placeholder="Search vendors..."
											value={searchVendor}
											onChange={(e) => setSearchVendor(e.target.value)}
											className="w-64"
										/>
									</div>
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="space-y-3">
									{filteredVendors.map((vendor) => (
										<div
											key={vendor._id}
											className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
											onClick={() => handleVendorSelect(vendor)}>
											<div className="flex items-center space-x-4">
												<div className="flex-shrink-0">
													<div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
														{vendor.profileImageUrl ? (
															<img
																src={vendor.profileImageUrl}
																alt={vendor.name}
																className="w-12 h-12 rounded-full object-cover"
															/>
														) : (
															<User className="h-6 w-6 text-gray-400" />
														)}
													</div>
												</div>
												<div className="flex-1">
													<div className="flex items-center space-x-2">
														<span className="font-medium">{vendor.name}</span>
														<Badge
															variant={
																vendor.status === 'active'
																	? 'default'
																	: 'secondary'
															}>
															{vendor.status || 'active'}
														</Badge>
														<Badge variant="outline">
															{vendor.professionType || 'Interior Designer'}
														</Badge>
													</div>
													<div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
														<span className="flex items-center space-x-1">
															<Mail className="h-3 w-3" />
															<span>{vendor.email}</span>
														</span>
														{vendor.phone && (
															<span className="flex items-center space-x-1">
																<Phone className="h-3 w-3" />
																<span>{vendor.phone}</span>
															</span>
														)}
														{vendor.location?.city && (
															<span className="flex items-center space-x-1">
																<MapPin className="h-3 w-3" />
																<span>
																	{vendor.location.city},{' '}
																	{vendor.location.state}
																</span>
															</span>
														)}
													</div>
													<div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
														<span className="flex items-center space-x-1">
															<Package className="h-3 w-3" />
															<span>{vendor.totalProducts || 0} products</span>
														</span>
														<span className="flex items-center space-x-1">
															<Star className="h-3 w-3" />
															<span>{vendor.averageRating || 0} rating</span>
														</span>
														<span>
															Joined:{' '}
															{new Date(vendor.createdAt).toLocaleDateString()}
														</span>
													</div>
												</div>
											</div>
											<div className="flex-shrink-0">
												<Button size="sm" variant="outline">
													Manage Categories
												</Button>
											</div>
										</div>
									))}
									{filteredVendors.length === 0 && (
										<div className="text-center py-8 text-gray-500">
											<Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
											<p className="text-lg font-medium">No vendors found</p>
											<p className="text-sm">
												{searchVendor
													? 'Try adjusting your search terms'
													: 'No vendors have been registered yet'}
											</p>
										</div>
									)}
								</div>
							</CardContent>
						</Card>
					) : (
						// Selected Vendor Category Management
						<div className="space-y-6">
							{/* Back Button and Vendor Info */}
							<Card>
								<CardHeader>
									<div className="flex items-center space-x-4">
										<Button
											variant="ghost"
											size="sm"
											onClick={handleBackToVendorList}>
											<ArrowLeft className="h-4 w-4 mr-2" />
											Back to Vendors
										</Button>
										<div className="flex-1">
											<div className="flex items-center space-x-3">
												<div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
													{selectedVendor.profileImageUrl ? (
														<img
															src={selectedVendor.profileImageUrl}
															alt={selectedVendor.name}
															className="w-10 h-10 rounded-full object-cover"
														/>
													) : (
														<User className="h-5 w-5 text-gray-400" />
													)}
												</div>
												<div>
													<h2 className="text-lg font-semibold">
														{selectedVendor.name}
													</h2>
													<p className="text-sm text-gray-600">
														{selectedVendor.email} •{' '}
														{selectedVendor.professionType ||
															'Interior Designer'}
													</p>
												</div>
											</div>
										</div>
									</div>
								</CardHeader>
							</Card>

							{/* Vendor Categories Management */}
							<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
								{/* Current Categories */}
								<Card>
									<CardHeader>
										<CardTitle>
											Assigned Categories ({vendorCategories.length})
										</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="space-y-3">
											{vendorCategories.map((category, index) => (
												<div
													key={index}
													className="flex items-center justify-between p-3 border rounded-lg">
													<div className="flex-1">
														<span className="font-medium">
															{category.title || category}
														</span>
														{category.description && (
															<p className="text-sm text-gray-600 mt-1">
																{category.description}
															</p>
														)}
													</div>
													<Button
														size="sm"
														variant="destructive"
														onClick={() =>
															handleRemoveCategoryFromVendor(
																category.title || category
															)
														}>
														<Trash2 className="h-4 w-4" />
													</Button>
												</div>
											))}
											{vendorCategories.length === 0 && (
												<div className="text-center py-8 text-gray-500">
													<Package className="h-8 w-8 text-gray-400 mx-auto mb-3" />
													<p className="font-medium">No categories assigned</p>
													<p className="text-sm">
														Assign platform categories from the list on the
														right
													</p>
												</div>
											)}
										</div>
									</CardContent>
								</Card>

								{/* Available Categories */}
								<Card>
									<CardHeader>
										<CardTitle>Available Platform Categories</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="space-y-3">
											{allCategories
												.filter(
													(cat) =>
														cat.categoryType === 'platform' &&
														!vendorCategories.some(
															(vc) => (vc.title || vc) === cat.title
														)
												)
												.map((category) => (
													<div
														key={category._id}
														className="flex items-center justify-between p-3 border rounded-lg">
														<div className="flex-1">
															<p className="font-medium">{category.title}</p>
															<p className="text-sm text-gray-600">
																{category.description}
															</p>
															<p className="text-xs text-gray-500 mt-1">
																{category.designs || 0} products using this
																category
															</p>
														</div>
														<Button
															size="sm"
															variant="outline"
															onClick={() =>
																handleAssignCategoryToVendor(category.title)
															}>
															<Plus className="h-4 w-4 mr-1" />
															Assign
														</Button>
													</div>
												))}
											{allCategories.filter(
												(cat) =>
													cat.categoryType === 'platform' &&
													!vendorCategories.some(
														(vc) => (vc.title || vc) === cat.title
													)
											).length === 0 && (
												<div className="text-center py-8 text-gray-500">
													<CheckCircle className="h-8 w-8 text-green-400 mx-auto mb-3" />
													<p className="font-medium">
														All categories assigned!
													</p>
													<p className="text-sm">
														This vendor has access to all available platform
														categories
													</p>
												</div>
											)}
										</div>
									</CardContent>
								</Card>
							</div>
						</div>
					)}
				</TabsContent>
			</Tabs>

			{/* Create/Edit Dialog */}
			<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
				<DialogContent className="sm:max-w-[425px]">
					<DialogHeader>
						<DialogTitle>
							{isEditMode ? 'Edit Category' : 'Add Category'}
						</DialogTitle>
					</DialogHeader>
					<div className="space-y-4">
						<div>
							<Label htmlFor="title">Category Title *</Label>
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
							<Label htmlFor="description">Description *</Label>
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
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="room">Room</SelectItem>
									<SelectItem value="service">Service</SelectItem>
									<SelectItem value="style">Style</SelectItem>
									<SelectItem value="other">Other</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label htmlFor="image">Category Image</Label>
							<Input
								id="image"
								type="file"
								accept="image/*"
								onChange={handleImageUpload}
							/>
							{imagePreview && (
								<div className="mt-2 relative">
									<img
										src={imagePreview}
										alt="Preview"
										className="w-32 h-32 object-cover rounded"
									/>
									<Button
										size="sm"
										variant="destructive"
										className="absolute top-0 right-0 h-6 w-6 p-0"
										onClick={() => {
											setImagePreview(null);
											setSelectedImage(null);
										}}>
										<X className="h-4 w-4" />
									</Button>
								</div>
							)}
						</div>
					</div>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => {
								setIsDialogOpen(false);
								resetForm();
							}}>
							Cancel
						</Button>
						<Button onClick={handleCategorySubmit}>
							{isEditMode ? 'Update' : 'Create'} Category
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Category View Modal */}
			<Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
				<DialogContent className="sm:max-w-[500px]">
					<DialogHeader>
						<DialogTitle>Category Details</DialogTitle>
					</DialogHeader>
					{viewingCategory && (
						<div className="space-y-4">
							<div>
								<Label>Category Title</Label>
								<p className="text-sm bg-gray-50 p-2 rounded">
									{viewingCategory.title}
								</p>
							</div>
							<div>
								<Label>Description</Label>
								<p className="text-sm bg-gray-50 p-2 rounded">
									{viewingCategory.description}
								</p>
							</div>
							<div>
								<Label>Type</Label>
								<p className="text-sm bg-gray-50 p-2 rounded">
									{viewingCategory.type}
								</p>
							</div>
							<div>
								<Label>Status</Label>
								<div className="flex items-center space-x-2">
									<Badge
										variant={
											viewingCategory.isActive ? 'default' : 'secondary'
										}>
										{viewingCategory.isActive ? 'Active' : 'Inactive'}
									</Badge>
									<Badge
										variant={
											viewingCategory.categoryType === 'platform'
												? 'default'
												: 'secondary'
										}>
										{viewingCategory.categoryType === 'platform'
											? 'Platform'
											: 'Custom'}
									</Badge>
								</div>
							</div>
							{viewingCategory.vendorName && (
								<div>
									<Label>Vendor</Label>
									<p className="text-sm bg-gray-50 p-2 rounded">
										{viewingCategory.vendorName}
									</p>
								</div>
							)}
							<div>
								<Label>Product Count</Label>
								<p className="text-sm bg-gray-50 p-2 rounded">
									{viewingCategory.designs || 0} products
								</p>
							</div>
							<div>
								<Label>Created</Label>
								<p className="text-sm bg-gray-50 p-2 rounded">
									{new Date(viewingCategory.createdAt).toLocaleDateString()}
								</p>
							</div>
							{(viewingCategory.imageUrl ||
								viewingCategory.processedImageUrl) && (
								<div>
									<Label>Image</Label>
									<img
										src={
											viewingCategory.processedImageUrl ||
											viewingCategory.imageUrl
										}
										alt={viewingCategory.title}
										className="w-full h-48 object-cover rounded"
									/>
								</div>
							)}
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

export default AdminCategoryManagement;
