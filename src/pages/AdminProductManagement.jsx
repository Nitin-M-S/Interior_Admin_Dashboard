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
	Package,
	Plus,
	RefreshCw,
	Search,
	Star,
	Trash2,
	User,
	X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import {
	useAdminDeleteProductMutation,
	useAdminGetAllProductsQuery,
	useAdminGetProductByIdQuery,
	useAdminGetProductStatsQuery,
	useAdminUpdateProductMutation,
	useAdminUpdateProductStatusMutation,
} from '../store/api';

const AdminProductManagement = () => {
	const { isAuthenticated, admin } = useSelector((state) => state.auth);

	// State management
	const [searchProduct, setSearchProduct] = useState('');
	const [statusFilter, setStatusFilter] = useState('');
	const [vendorFilter, setVendorFilter] = useState('');
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [isViewModalOpen, setIsViewModalOpen] = useState(false);
	const [editingProduct, setEditingProduct] = useState(null);
	const [viewingProduct, setViewingProduct] = useState(null);
	const [notification, setNotification] = useState(null);
	const [page, setPage] = useState(1);

	// Queries
	const {
		data: productsRes,
		isLoading: productsLoading,
		refetch: refetchProducts,
	} = useAdminGetAllProductsQuery({
		page,
		limit: 10,
		search: searchProduct,
		status: statusFilter,
		vendor: vendorFilter,
	});

	const { data: statsRes } = useAdminGetProductStatsQuery();

	// Mutations
	const [updateProduct] = useAdminUpdateProductMutation();
	const [deleteProduct] = useAdminDeleteProductMutation();
	const [updateProductStatus] = useAdminUpdateProductStatusMutation();

	// Data processing
	const products = useMemo(
		() => productsRes?.data?.products || [],
		[productsRes]
	);
	const stats = useMemo(() => statsRes?.data || {}, [statsRes]);
	const totalPages = productsRes?.data?.totalPages || 1;

	// Notification helper
	const addNotification = (notif) => {
		setNotification(notif);
		setTimeout(() => setNotification(null), notif.duration || 3000);
	};

	// Handlers
	const handleStatusChange = async (productId, newStatus) => {
		try {
			await updateProductStatus({ productId, status: newStatus }).unwrap();
			addNotification({
				type: 'success',
				message: `Product status updated to ${newStatus}`,
				duration: 3000,
			});
			refetchProducts();
		} catch (error) {
			addNotification({
				type: 'error',
				message: error.data?.message || 'Failed to update status',
				duration: 5000,
			});
		}
	};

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

	const handleViewProduct = (product) => {
		setViewingProduct(product);
		setIsViewModalOpen(true);
	};

	// Authentication check
	if (!isAuthenticated || !admin) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-center">
					<AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
					<p className="text-lg font-medium">Access Denied</p>
					<p className="text-gray-600">Admin credentials required</p>
				</div>
			</div>
		);
	}

	if (productsLoading) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-center">
					<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4" />
					<p className="text-gray-600">Loading products...</p>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex justify-between items-center">
				<div>
					<h1 className="text-2xl font-bold">Product Management</h1>
					<p className="text-gray-600">
						Manage all products across the platform
					</p>
				</div>
				<Button onClick={refetchProducts}>
					<RefreshCw className="h-4 w-4 mr-2" />
					Refresh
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

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardContent className="p-6">
						<div className="flex items-center space-x-2">
							<Package className="h-8 w-8 text-blue-600" />
							<div>
								<p className="text-2xl font-bold">{stats.totalProducts || 0}</p>
								<p className="text-gray-600">Total Products</p>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-6">
						<div className="flex items-center space-x-2">
							<CheckCircle className="h-8 w-8 text-green-600" />
							<div>
								<p className="text-2xl font-bold">
									{stats.activeProducts || 0}
								</p>
								<p className="text-gray-600">Active Products</p>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-6">
						<div className="flex items-center space-x-2">
							<AlertCircle className="h-8 w-8 text-yellow-600" />
							<div>
								<p className="text-2xl font-bold">
									{stats.pendingProducts || 0}
								</p>
								<p className="text-gray-600">Pending Products</p>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-6">
						<div className="flex items-center space-x-2">
							<X className="h-8 w-8 text-red-600" />
							<div>
								<p className="text-2xl font-bold">
									{stats.inactiveProducts || 0}
								</p>
								<p className="text-gray-600">Inactive Products</p>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Filters */}
			<Card>
				<CardContent className="p-6">
					<div className="flex flex-wrap gap-4">
						<div className="flex items-center space-x-2">
							<Search className="h-4 w-4 text-gray-400" />
							<Input
								placeholder="Search products..."
								value={searchProduct}
								onChange={(e) => setSearchProduct(e.target.value)}
								className="w-64"
							/>
						</div>
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger className="w-40">
								<SelectValue placeholder="All Statuses" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="">All Statuses</SelectItem>
								<SelectItem value="active">Active</SelectItem>
								<SelectItem value="inactive">Inactive</SelectItem>
								<SelectItem value="pending">Pending</SelectItem>
								<SelectItem value="rejected">Rejected</SelectItem>
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Products List */}
			<Card>
				<CardHeader>
					<CardTitle>All Products ({products.length})</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{products.map((product) => (
							<div
								key={product._id}
								className="flex items-center justify-between p-4 border rounded-lg">
								<div className="flex items-center space-x-4">
									<div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
										{product.processedImages && product.processedImages[0] ? (
											<img
												src={product.processedImages[0]}
												alt={product.name}
												className="w-16 h-16 rounded-lg object-cover"
											/>
										) : (
											<Package className="h-8 w-8 text-gray-400" />
										)}
									</div>
									<div className="flex-1">
										<div className="flex items-center space-x-2">
											<h3 className="font-medium">{product.name}</h3>
											<Badge
												variant={
													product.status === 'active' ? 'default' : 'secondary'
												}>
												{product.status}
											</Badge>
											{product.category && (
												<Badge variant="outline">{product.category}</Badge>
											)}
										</div>
										<p className="text-sm text-gray-600 mt-1">
											{product.description}
										</p>
										<div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
											<span className="flex items-center space-x-1">
												<User className="h-3 w-3" />
												<span>{product.vendorName}</span>
											</span>
											{product.priceRange && (
												<span>
													{product.priceRange.currency} {product.priceRange.min}{' '}
													- {product.priceRange.max}
												</span>
											)}
											{product.rating && (
												<span className="flex items-center space-x-1">
													<Star className="h-3 w-3 text-yellow-500" />
													<span>{product.rating}</span>
												</span>
											)}
										</div>
									</div>
								</div>
								<div className="flex space-x-2">
									<Select
										value={product.status}
										onValueChange={(status) =>
											handleStatusChange(product._id, status)
										}>
										<SelectTrigger className="w-32">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="active">Active</SelectItem>
											<SelectItem value="inactive">Inactive</SelectItem>
											<SelectItem value="pending">Pending</SelectItem>
											<SelectItem value="rejected">Rejected</SelectItem>
										</SelectContent>
									</Select>
									<Button
										size="sm"
										variant="outline"
										onClick={() => handleViewProduct(product)}>
										<Eye className="h-4 w-4" />
									</Button>
									<Button
										size="sm"
										variant="destructive"
										onClick={() => handleDeleteProduct(product._id)}>
										<Trash2 className="h-4 w-4" />
									</Button>
								</div>
							</div>
						))}
						{products.length === 0 && (
							<div className="text-center py-8 text-gray-500">
								<Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
								<p>No products found</p>
							</div>
						)}
					</div>
				</CardContent>
			</Card>

			{/* Pagination */}
			{totalPages > 1 && (
				<div className="flex justify-center space-x-2">
					<Button
						variant="outline"
						disabled={page === 1}
						onClick={() => setPage(page - 1)}>
						Previous
					</Button>
					<span className="flex items-center px-4">
						Page {page} of {totalPages}
					</span>
					<Button
						variant="outline"
						disabled={page === totalPages}
						onClick={() => setPage(page + 1)}>
						Next
					</Button>
				</div>
			)}

			{/* View Product Modal */}
			<Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
				<DialogContent className="sm:max-w-[600px]">
					<DialogHeader>
						<DialogTitle>Product Details</DialogTitle>
					</DialogHeader>
					{viewingProduct && (
						<div className="space-y-4">
							<div>
								<Label>Product Name</Label>
								<p className="text-sm bg-gray-50 p-2 rounded">
									{viewingProduct.name}
								</p>
							</div>
							<div>
								<Label>Description</Label>
								<p className="text-sm bg-gray-50 p-2 rounded">
									{viewingProduct.description}
								</p>
							</div>
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label>Category</Label>
									<p className="text-sm bg-gray-50 p-2 rounded">
										{viewingProduct.category}
									</p>
								</div>
								<div>
									<Label>Status</Label>
									<Badge
										variant={
											viewingProduct.status === 'active'
												? 'default'
												: 'secondary'
										}>
										{viewingProduct.status}
									</Badge>
								</div>
							</div>
							<div>
								<Label>Vendor</Label>
								<p className="text-sm bg-gray-50 p-2 rounded">
									{viewingProduct.vendorName}
								</p>
							</div>
							{viewingProduct.processedImages &&
								viewingProduct.processedImages.length > 0 && (
									<div>
										<Label>Images</Label>
										<div className="grid grid-cols-2 gap-2 mt-2">
											{viewingProduct.processedImages
												.slice(0, 4)
												.map((img, index) => (
													<img
														key={index}
														src={img}
														alt={`${viewingProduct.name} ${index + 1}`}
														className="w-full h-32 object-cover rounded"
													/>
												))}
										</div>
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

export default AdminProductManagement;
