// src/pages/ListCategories.jsx

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
	Trash2,
	Users,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVendor } from '../context/VendorContext';

const ListCategories = () => {
	const {
		// Core Data
		categories,
		vendor,

		// State
		isAuthenticated,
		loading,
		error,
		dataLoaded,

		// Functions
		deleteCategory,
		refreshData,
		clearError,
		addNotification,

		// Helper Functions
		formatDate,
	} = useVendor();

	const navigate = useNavigate();

	// Local state
	const [searchQuery, setSearchQuery] = useState('');
	const [selectedTab, setSelectedTab] = useState('all');
	const [categoryType, setCategoryType] = useState('all'); // 'all', 'global', 'vendor'
	const [sortBy, setSortBy] = useState('newest');
	const [deleting, setDeleting] = useState({});
	const [refreshing, setRefreshing] = useState(false);
	const [globalCategories, setGlobalCategories] = useState([]);
	const [vendorCategories, setVendorCategories] = useState([]);

	// ====================== CATEGORY PROCESSING ======================

	useEffect(() => {
		if (categories && categories.length > 0) {
			
			let allCategories = [];

			if (categories.vendorCategories && categories.globalCategories) {
				// Data from getMyCategories endpoint
				allCategories = [
					...categories.vendorCategories,
					...categories.globalCategories,
				];
				setVendorCategories(categories.vendorCategories);
				setGlobalCategories(categories.globalCategories);
			} else if (Array.isArray(categories)) {
				// Data from getAllCategories endpoint
				const global = categories.filter(
					(cat) => cat.isGlobal || cat.ownership === 'global' || !cat.vendorId
				);

				const vendorSpecific = categories.filter(
					(cat) =>
						!cat.isGlobal &&
						cat.ownership === 'vendor' &&
						cat.vendorId === vendor?._id
				);

				setGlobalCategories(global);
				setVendorCategories(vendorSpecific);
			}
		}
	}, [categories, vendor]);

	// Get combined categories based on filter
	const getAllCategories = () => {
		switch (categoryType) {
			case 'global':
				return globalCategories;
			case 'vendor':
				return vendorCategories;
			default:
				return [...globalCategories, ...vendorCategories];
		}
	};

	// Enhanced filtering logic
	const filteredCategories = getAllCategories().filter((category) => {
		const matchesSearch =
			category.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
			category.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
			category.type?.toLowerCase().includes(searchQuery.toLowerCase());

		const matchesTab =
			selectedTab === 'all' ||
			category.type?.toLowerCase() === selectedTab.toLowerCase() ||
			category.title?.toLowerCase().includes(selectedTab.toLowerCase());

		return matchesSearch && matchesTab;
	});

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
		total: getAllCategories().length,
		global: globalCategories.length,
		vendor: vendorCategories.length,
		room: getAllCategories().filter((cat) => cat.type === 'room').length,
		service: getAllCategories().filter((cat) => cat.type === 'service').length,
	};

	// ====================== HELPER FUNCTIONS ======================

	// Check if category is editable by current vendor
	const isCategoryEditable = (category) => {
		// Global categories are not editable by vendors (only admins)
		if (category.isGlobal || category.ownership === 'global') {
			return vendor?.role === 'admin';
		}
		// Vendor can edit their own categories
		return (
			category.canEdit ||
			category.vendorId === vendor?._id ||
			(!category.isGlobal && category.ownership === 'vendor')
		);
	};

	// Check if category is deletable by current vendor
	const isCategoryDeletable = (category) => {
		// Global categories can only be deleted by admins
		if (category.isGlobal || category.ownership === 'global') {
			return vendor?.role === 'admin';
		}
		// Vendor can delete their own categories
		return (
			category.canDelete ||
			category.vendorId === vendor?._id ||
			(!category.isGlobal && category.ownership === 'vendor')
		);
	};

	// Get category ownership display
	const getCategoryOwnership = (category) => {
		if (category.isGlobal || category.ownership === 'global') {
			return {
				type: 'global',
				label: 'Global Category',
				icon: Globe,
				color: 'text-blue-600',
				bgColor: 'bg-blue-50',
				description: 'Available to all vendors',
			};
		}

		return {
			type: 'vendor',
			label: 'Your Category',
			icon: Lock,
			color: 'text-green-600',
			bgColor: 'bg-green-50',
			description: 'Created by you',
		};
	};

	// ====================== EVENT HANDLERS ======================

	// Enhanced delete handler with permission checks
	const handleDeleteCategory = async (category) => {
		// Check permissions first
		if (!isCategoryDeletable(category)) {
			addNotification({
				type: 'error',
				message: 'You do not have permission to delete this category',
				duration: 5000,
			});
			return;
		}

		const ownership = getCategoryOwnership(category);
		const confirmMessage =
			ownership.type === 'global'
				? 'Are you sure you want to delete this global category? This will affect all vendors using it.'
				: 'Are you sure you want to delete this category? This action cannot be undone.';

		if (!window.confirm(confirmMessage)) {
			return;
		}

		try {
			setDeleting((prev) => ({ ...prev, [category._id]: true }));
			await deleteCategory(category._id);

			addNotification({
				type: 'success',
				message: 'Category deleted successfully',
				duration: 3000,
			});
		} catch (error) {
			console.error('Failed to delete category:', error);
			addNotification({
				type: 'error',
				message:
					error.message || 'Failed to delete category. Please try again.',
				duration: 5000,
			});
		} finally {
			setDeleting((prev) => ({ ...prev, [category._id]: false }));
		}
	};

	// Handle edit category with permission checks
	const handleEditCategory = (category) => {
		if (!isCategoryEditable(category)) {
			addNotification({
				type: 'error',
				message: 'You do not have permission to edit this category',
				duration: 5000,
			});
			return;
		}

		navigate('/vendor/add-category', {
			state: {
				editMode: true,
				categoryData: category,
			},
		});
	};

	// Handle add category
	const handleAddCategory = () => {
		navigate('/vendor/add-category');
	};

	// Handle refresh
	const handleRefresh = async () => {
		setRefreshing(true);
		try {
			await refreshData();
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
	if (loading && !dataLoaded) {
		return (
			<div className="space-y-6">
				<div className="text-center py-8">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
					<p className="mt-4 text-gray-600">Loading categories...</p>
				</div>
			</div>
		);
	}

	// Error state
	if (error) {
		return (
			<div className="space-y-6">
				<div className="text-center py-8">
					<AlertCircle className="w-12 h-12 mx-auto text-red-500 mb-4" />
					<h2 className="text-xl font-semibold text-red-900 mb-2">
						Error Loading Categories
					</h2>
					<p className="text-red-700 mb-4">{error}</p>
					<div className="flex justify-center gap-3">
						<Button onClick={clearError} variant="outline">
							Dismiss
						</Button>
						<Button onClick={handleRefresh} disabled={refreshing}>
							{refreshing ? (
								<RefreshCw className="w-4 h-4 mr-2 animate-spin" />
							) : (
								<RefreshCw className="w-4 h-4 mr-2" />
							)}
							Retry
						</Button>
					</div>
				</div>
			</div>
		);
	}

	// ====================== MAIN RENDER ======================

	return (
		<div className="space-y-6">
			{/* Page Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-2xl font-bold text-gray-900">Categories</h1>
					<p className="text-gray-600 mt-1">
						Manage your design categories. Use global categories or create your
						own.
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
					<Button onClick={handleAddCategory}>
						<Plus className="w-4 h-4 mr-2" />
						Add Category
					</Button>
				</div>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-5 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Total Categories</p>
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
								<p className="text-sm text-gray-600">Global</p>
								<p className="text-2xl font-bold">{categoryStats.global}</p>
							</div>
							<Globe className="w-8 h-8 text-green-600" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Your Categories</p>
								<p className="text-2xl font-bold">{categoryStats.vendor}</p>
							</div>
							<Lock className="w-8 h-8 text-purple-600" />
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
						placeholder="Search categories..."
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
						<option value="all">All Categories</option>
						<option value="global">Global Only</option>
						<option value="vendor">Your Categories</option>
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
								No categories found
							</h3>
							<p className="text-gray-500">
								{searchQuery || selectedTab !== 'all' || categoryType !== 'all'
									? 'No categories found matching your criteria.'
									: 'No categories available. Add your first category to get started.'}
							</p>
							{!searchQuery &&
								selectedTab === 'all' &&
								categoryType === 'all' && (
									<Button className="mt-4" onClick={handleAddCategory}>
										<Plus className="w-4 h-4 mr-2" />
										Add Your First Category
									</Button>
								)}
						</div>
					) : (
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
							{sortedCategories.map((category) => {
								const ownership = getCategoryOwnership(category);
								const canEdit = isCategoryEditable(category);
								const canDelete = isCategoryDeletable(category);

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
													{category.designs !== undefined && (
														<p className="text-xs text-gray-600 mt-1">
															{category.designs} products
														</p>
													)}
												</div>
												<div className="flex items-center space-x-1">
													{canDelete && (
														<Button
															variant="ghost"
															size="sm"
															onClick={() => handleDeleteCategory(category)}
															disabled={deleting[category._id || category.id]}
															className="text-red-600 hover:text-red-700">
															{deleting[category._id || category.id] ? (
																<RefreshCw className="w-4 h-4 animate-spin" />
															) : (
																<Trash2 className="w-4 h-4" />
															)}
														</Button>
													)}
													{canEdit && (
														<Button
															variant="ghost"
															size="sm"
															onClick={() => handleEditCategory(category)}>
															<Edit className="w-4 h-4" />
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
														ownership.type === 'global'
															? 'default'
															: 'secondary'
													}
													className="text-xs">
													{ownership.type === 'global' ? 'Global' : 'Yours'}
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
		</div>
	);
};

export default ListCategories;
