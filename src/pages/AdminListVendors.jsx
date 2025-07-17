// src/pages/AdminListVendors.tsx - COMPLETE FUNCTIONAL VERSION
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
	AlertCircle,
	Award,
	Building,
	Calendar,
	CheckCircle,
	Clock,
	Edit,
	Eye,
	Filter,
	Mail,
	MapPin,
	MoreHorizontal,
	Phone,
	RefreshCw,
	Search,
	Star,
	TrendingUp,
	UserPlus,
	Users,
	X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import {
	useAdminGetVendorsQuery,
	useAdminUpdateVendorStatusMutation,
} from '../store/api';

const AdminListVendors = () => {
	const navigate = useNavigate();
	const { isAuthenticated, admin } = useSelector((state) => state.auth);

	// State management
	const [searchQuery, setSearchQuery] = useState('');
	const [statusFilter, setStatusFilter] = useState('all');
	const [professionFilter, setProfessionFilter] = useState('all');
	const [locationFilter, setLocationFilter] = useState('all');
	const [sortBy, setSortBy] = useState('newest');
	// const [viewMode, setViewMode] = (useState < 'grid') | ('list' > 'grid');
	const [selectedVendor, setSelectedVendor] = useState | (null > null);
	const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
	const [notification, setNotification] = useState | (null > null);
	const [isLoading, setIsLoading] = useState(false);

	// Fetch vendors data
	const {
		data: vendorsData,
		isLoading: isLoadingVendors,
		refetch,
	} = useAdminGetVendorsQuery({
		search: searchQuery,
		status: statusFilter === 'all' ? '' : statusFilter,
		professionType: professionFilter === 'all' ? '' : professionFilter,
		location: locationFilter === 'all' ? '' : locationFilter,
		sortBy,
	});

	// Mutation for updating vendor status
	const [updateVendorStatus] = useAdminUpdateVendorStatusMutation();

	// Process vendors data
	const vendors = useMemo(() => {
		return vendorsData?.data?.vendors || [];
	}, [vendorsData]);

	// Calculate statistics
	const stats = useMemo(() => {
		const totalVendors = vendors.length;
		const activeVendors = vendors.filter((v) => v.status === 'active').length;
		const pendingVendors = vendors.filter((v) => v.status === 'pending').length;
		const suspendedVendors = vendors.filter(
			(v) => v.status === 'suspended'
		).length;
		const inactiveVendors = vendors.filter(
			(v) => v.status === 'inactive'
		).length;

		return {
			totalVendors,
			activeVendors,
			pendingVendors,
			suspendedVendors,
			inactiveVendors,
		};
	}, [vendors]);

	// Get unique profession types for filter
	const professionTypes = useMemo(() => {
		const types = vendors.map((v) => v.professionType).filter(Boolean);
		return [...new Set(types)];
	}, [vendors]);

	// Get unique locations for filter
	const locations = useMemo(() => {
		const cities = vendors.map((v) => v.location?.city).filter(Boolean);
		return [...new Set(cities)];
	}, [vendors]);

	// Notification helper
	const addNotification = (notif) => {
		setNotification(notif);
		setTimeout(() => setNotification(null), notif.duration || 3000);
	};

	// Handle status change
	const handleStatusChange = async (vendorId, newStatus) => {
		if (
			!window.confirm(
				`Are you sure you want to change this vendor's status to ${newStatus}?`
			)
		) {
			return;
		}

		setIsLoading(true);
		try {
			await updateVendorStatus({ vendorId, status: newStatus }).unwrap();
			addNotification({
				type: 'success',
				message: `Vendor status updated to ${newStatus} successfully`,
				duration: 3000,
			});
			refetch();
		} catch (error) {
			addNotification({
				type: 'error',
				message: error.data?.message || 'Failed to update vendor status',
				duration: 5000,
			});
		} finally {
			setIsLoading(false);
		}
	};

	// Get status color
	const getStatusColor = (status) => {
		switch (status) {
			case 'active':
				return 'bg-green-100 text-green-800 border-green-200';
			case 'pending':
				return 'bg-yellow-100 text-yellow-800 border-yellow-200';
			case 'suspended':
				return 'bg-red-100 text-red-800 border-red-200';
			case 'inactive':
				return 'bg-gray-100 text-gray-800 border-gray-200';
			default:
				return 'bg-gray-100 text-gray-800 border-gray-200';
		}
	};

	// Get status icon
	const getStatusIcon = (status) => {
		switch (status) {
			case 'active':
				return <CheckCircle className="h-4 w-4" />;
			case 'pending':
				return <Clock className="h-4 w-4" />;
			case 'suspended':
				return <X className="h-4 w-4" />;
			case 'inactive':
				return <AlertCircle className="h-4 w-4" />;
			default:
				return <AlertCircle className="h-4 w-4" />;
		}
	};

	// Handle vendor detail view
	const handleViewVendor = (vendor) => {
		setSelectedVendor(vendor);
		setIsDetailDialogOpen(true);
	};

	// Format date
	const formatDate = (dateString) => {
		return new Date(dateString).toLocaleDateString('en-IN', {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
		});
	};

	// Authentication check
	if (!isAuthenticated || !admin) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-center">
					<AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
					<p className="text-lg font-medium">Access Denied</p>
					<p className="text-gray-600">
						Please log in as an admin to manage vendors
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex justify-between items-center">
				<div>
					<h1 className="text-2xl font-bold">Vendor Management</h1>
					<p className="text-gray-600">
						Manage all vendors on the platform ({stats.totalVendors} total)
					</p>
				</div>
				<div className="flex space-x-2">
					<Button
						variant="outline"
						onClick={() => refetch()}
						disabled={isLoadingVendors}>
						<RefreshCw
							className={`h-4 w-4 mr-2 ${
								isLoadingVendors ? 'animate-spin' : ''
							}`}
						/>
						Refresh
					</Button>
					<Button onClick={() => navigate('/admin/add-vendor')}>
						<UserPlus className="h-4 w-4 mr-2" />
						Add New Vendor
					</Button>
				</div>
			</div>

			{/* Notification */}
			{notification && (
				<div
					className={`p-4 rounded-lg ${
						notification.type === 'success'
							? 'bg-green-50 text-green-800'
							: notification.type === 'error'
							? 'bg-red-50 text-red-800'
							: 'bg-blue-50 text-blue-800'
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

			{/* Statistics Cards */}
			<div className="grid grid-cols-1 md:grid-cols-5 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Total Vendors</p>
								<p className="text-2xl font-bold">{stats.totalVendors}</p>
							</div>
							<Users className="h-8 w-8 text-blue-600" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Active</p>
								<p className="text-2xl font-bold text-green-600">
									{stats.activeVendors}
								</p>
							</div>
							<CheckCircle className="h-8 w-8 text-green-600" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Pending</p>
								<p className="text-2xl font-bold text-yellow-600">
									{stats.pendingVendors}
								</p>
							</div>
							<Clock className="h-8 w-8 text-yellow-600" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Suspended</p>
								<p className="text-2xl font-bold text-red-600">
									{stats.suspendedVendors}
								</p>
							</div>
							<X className="h-8 w-8 text-red-600" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Inactive</p>
								<p className="text-2xl font-bold text-gray-600">
									{stats.inactiveVendors}
								</p>
							</div>
							<AlertCircle className="h-8 w-8 text-gray-600" />
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Filters */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center space-x-2">
						<Filter className="h-5 w-5" />
						<span>Filters</span>
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
						<div>
							<Label>Search Vendors</Label>
							<div className="relative">
								<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
								<Input
									placeholder="Search by name, email, phone..."
									value={searchQuery}
									onChange={(e) => setSearchQuery(e.target.value)}
									className="pl-10"
								/>
							</div>
						</div>
						<div>
							<Label>Status</Label>
							<Select value={statusFilter} onValueChange={setStatusFilter}>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All Status</SelectItem>
									<SelectItem value="active">Active</SelectItem>
									<SelectItem value="pending">Pending</SelectItem>
									<SelectItem value="suspended">Suspended</SelectItem>
									<SelectItem value="inactive">Inactive</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label>Profession</Label>
							<Select
								value={professionFilter}
								onValueChange={setProfessionFilter}>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All Professions</SelectItem>
									{professionTypes.map((type) => (
										<SelectItem key={type} value={type}>
											{type}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label>Location</Label>
							<Select value={locationFilter} onValueChange={setLocationFilter}>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All Locations</SelectItem>
									{locations.map((location) => (
										<SelectItem key={location} value={location}>
											{location}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label>Sort By</Label>
							<Select value={sortBy} onValueChange={setSortBy}>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="newest">Newest First</SelectItem>
									<SelectItem value="oldest">Oldest First</SelectItem>
									<SelectItem value="name">Name A-Z</SelectItem>
									<SelectItem value="rating">Highest Rating</SelectItem>
									<SelectItem value="products">Most Products</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Vendors Grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{isLoadingVendors ? (
					// Loading skeleton
					Array.from({ length: 6 }).map((_, i) => (
						<Card key={i} className="animate-pulse">
							<CardContent className="p-6">
								<div className="flex items-center space-x-4">
									<div className="w-12 h-12 bg-gray-200 rounded-full" />
									<div className="flex-1">
										<div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
										<div className="h-3 bg-gray-200 rounded w-1/2" />
									</div>
								</div>
								<div className="mt-4 space-y-2">
									<div className="h-3 bg-gray-200 rounded w-full" />
									<div className="h-3 bg-gray-200 rounded w-2/3" />
								</div>
							</CardContent>
						</Card>
					))
				) : vendors.length === 0 ? (
					// Empty state
					<div className="col-span-full">
						<Card>
							<CardContent className="text-center py-12">
								<Users className="h-16 w-16 mx-auto mb-4 text-gray-400" />
								<p className="text-lg font-medium mb-2">No vendors found</p>
								<p className="text-gray-600 mb-4">
									{searchQuery ||
									statusFilter !== 'all' ||
									professionFilter !== 'all' ||
									locationFilter !== 'all'
										? 'Try adjusting your filters to see more vendors'
										: 'Get started by adding your first vendor'}
								</p>
								<Button onClick={() => navigate('/admin/add-vendor')}>
									<UserPlus className="h-4 w-4 mr-2" />
									Add First Vendor
								</Button>
							</CardContent>
						</Card>
					</div>
				) : (
					// Vendors list
					vendors.map((vendor) => (
						<Card
							key={vendor._id}
							className="hover:shadow-lg transition-shadow">
							<CardContent className="p-6">
								{/* Vendor Header */}
								<div className="flex items-start justify-between mb-4">
									<div className="flex items-center space-x-3">
										<Avatar className="h-12 w-12">
											<AvatarImage
												src={vendor.images?.profileImage}
												alt={vendor.name}
											/>
											<AvatarFallback className="bg-blue-100 text-blue-600">
												{vendor.name?.[0]?.toUpperCase() || 'V'}
											</AvatarFallback>
										</Avatar>
										<div>
											<h3 className="font-semibold text-lg">{vendor.name}</h3>
											<p className="text-sm text-gray-600">{vendor.title}</p>
											<p className="text-xs text-gray-500">
												{vendor.professionType}
											</p>
										</div>
									</div>
									<Badge className={`${getStatusColor(vendor.status)} border`}>
										{getStatusIcon(vendor.status)}
										<span className="ml-1 capitalize">{vendor.status}</span>
									</Badge>
								</div>

								{/* Vendor Details */}
								<div className="space-y-2 mb-4">
									<div className="flex items-center space-x-2 text-sm">
										<Mail className="h-4 w-4 text-gray-400" />
										<span className="truncate">{vendor.email}</span>
									</div>
									<div className="flex items-center space-x-2 text-sm">
										<Phone className="h-4 w-4 text-gray-400" />
										<span>{vendor.phone}</span>
									</div>
									<div className="flex items-center space-x-2 text-sm">
										<MapPin className="h-4 w-4 text-gray-400" />
										<span className="truncate">
											{vendor.location?.city && vendor.location?.state
												? `${vendor.location.city}, ${vendor.location.state}`
												: 'Location not specified'}
										</span>
									</div>
									<div className="flex items-center space-x-2 text-sm">
										<Star className="h-4 w-4 text-yellow-400" />
										<span>
											{vendor.rating || 0} ({vendor.reviewCount || 0} reviews)
										</span>
									</div>
								</div>

								{/* Statistics */}
								<div className="grid grid-cols-2 gap-4 mb-4">
									<div className="text-center">
										<p className="text-lg font-semibold">
											{vendor.totalProducts || 0}
										</p>
										<p className="text-xs text-gray-600">Products</p>
									</div>
									<div className="text-center">
										<p className="text-lg font-semibold">
											{vendor.totalCategories || 0}
										</p>
										<p className="text-xs text-gray-600">Categories</p>
									</div>
								</div>

								{/* Budget Level */}
								{vendor.budgetLevel && (
									<div className="flex items-center justify-center mb-4">
										<Badge variant="outline" className="text-xs">
											<TrendingUp className="h-3 w-3 mr-1" />
											{vendor.budgetLevel} Budget
										</Badge>
									</div>
								)}

								{/* Actions */}
								<div className="flex space-x-2">
									<Button
										size="sm"
										variant="outline"
										onClick={() => handleViewVendor(vendor)}
										className="flex-1">
										<Eye className="h-4 w-4 mr-1" />
										View
									</Button>
									<Select
										value={vendor.status}
										onValueChange={(value) =>
											handleStatusChange(vendor._id, value)
										}
										disabled={isLoading}>
										<SelectTrigger className="w-32">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="active">Active</SelectItem>
											<SelectItem value="pending">Pending</SelectItem>
											<SelectItem value="suspended">Suspended</SelectItem>
											<SelectItem value="inactive">Inactive</SelectItem>
										</SelectContent>
									</Select>
								</div>

								{/* Join Date */}
								<div className="mt-4 pt-4 border-t">
									<div className="flex items-center justify-between text-xs text-gray-500">
										<span>Joined: {formatDate(vendor.createdAt)}</span>
										{vendor.isVerified && (
											<div className="flex items-center space-x-1">
												<CheckCircle className="h-3 w-3 text-green-500" />
												<span>Verified</span>
											</div>
										)}
									</div>
								</div>
							</CardContent>
						</Card>
					))
				)}
			</div>

			{/* Vendor Detail Dialog */}
			<Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
				<DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Vendor Details</DialogTitle>
					</DialogHeader>

					{selectedVendor && (
						<div className="space-y-6">
							{/* Header */}
							<div className="flex items-center space-x-4">
								<Avatar className="h-16 w-16">
									<AvatarImage
										src={selectedVendor.images?.profileImage}
										alt={selectedVendor.name}
									/>
									<AvatarFallback className="bg-blue-100 text-blue-600 text-xl">
										{selectedVendor.name?.[0]?.toUpperCase() || 'V'}
									</AvatarFallback>
								</Avatar>
								<div className="flex-1">
									<h2 className="text-xl font-semibold">
										{selectedVendor.name}
									</h2>
									<p className="text-gray-600">{selectedVendor.title}</p>
									<p className="text-sm text-gray-500">
										{selectedVendor.professionType}
									</p>
									<div className="mt-2">
										<Badge
											className={`${getStatusColor(
												selectedVendor.status
											)} border`}>
											{getStatusIcon(selectedVendor.status)}
											<span className="ml-1 capitalize">
												{selectedVendor.status}
											</span>
										</Badge>
									</div>
								</div>
							</div>

							<Separator />

							{/* Details Tabs */}
							<Tabs defaultValue="contact" className="w-full">
								<TabsList className="grid w-full grid-cols-3">
									<TabsTrigger value="contact">Contact Info</TabsTrigger>
									<TabsTrigger value="business">Business Details</TabsTrigger>
									<TabsTrigger value="stats">Statistics</TabsTrigger>
								</TabsList>

								<TabsContent value="contact" className="space-y-4">
									<div className="grid grid-cols-2 gap-4">
										<div>
											<Label className="text-sm font-medium">Email</Label>
											<p className="text-sm">{selectedVendor.email}</p>
										</div>
										<div>
											<Label className="text-sm font-medium">Phone</Label>
											<p className="text-sm">{selectedVendor.phone}</p>
										</div>
										<div>
											<Label className="text-sm font-medium">City</Label>
											<p className="text-sm">
												{selectedVendor.location?.city || 'Not specified'}
											</p>
										</div>
										<div>
											<Label className="text-sm font-medium">State</Label>
											<p className="text-sm">
												{selectedVendor.location?.state || 'Not specified'}
											</p>
										</div>
										<div>
											<Label className="text-sm font-medium">Pincode</Label>
											<p className="text-sm">
												{selectedVendor.location?.pincode || 'Not specified'}
											</p>
										</div>
										<div>
											<Label className="text-sm font-medium">Verified</Label>
											<p className="text-sm">
												{selectedVendor.isVerified ? (
													<span className="text-green-600 flex items-center">
														<CheckCircle className="h-4 w-4 mr-1" />
														Yes
													</span>
												) : (
													<span className="text-red-600 flex items-center">
														<X className="h-4 w-4 mr-1" />
														No
													</span>
												)}
											</p>
										</div>
									</div>
								</TabsContent>

								<TabsContent value="business" className="space-y-4">
									<div className="grid grid-cols-2 gap-4">
										<div>
											<Label className="text-sm font-medium">Profession</Label>
											<p className="text-sm">{selectedVendor.professionType}</p>
										</div>
										<div>
											<Label className="text-sm font-medium">
												Budget Level
											</Label>
											<p className="text-sm">
												{selectedVendor.budgetLevel || 'Not specified'}
											</p>
										</div>
										<div>
											<Label className="text-sm font-medium">Rating</Label>
											<p className="text-sm flex items-center">
												<Star className="h-4 w-4 text-yellow-400 mr-1" />
												{selectedVendor.rating || 0} (
												{selectedVendor.reviewCount || 0} reviews)
											</p>
										</div>
										<div>
											<Label className="text-sm font-medium">Joined</Label>
											<p className="text-sm">
												{formatDate(selectedVendor.createdAt)}
											</p>
										</div>
									</div>

									{selectedVendor.categories &&
										selectedVendor.categories.length > 0 && (
											<div>
												<Label className="text-sm font-medium">
													Categories
												</Label>
												<div className="flex flex-wrap gap-2 mt-1">
													{selectedVendor.categories.map((category, index) => (
														<Badge key={index} variant="secondary">
															{category}
														</Badge>
													))}
												</div>
											</div>
										)}

									{selectedVendor.businessHighlights &&
										selectedVendor.businessHighlights.length > 0 && (
											<div>
												<Label className="text-sm font-medium">
													Business Highlights
												</Label>
												<div className="flex flex-wrap gap-2 mt-1">
													{selectedVendor.businessHighlights.map(
														(highlight, index) => (
															<Badge key={index} variant="outline">
																<Award className="h-3 w-3 mr-1" />
																{highlight}
															</Badge>
														)
													)}
												</div>
											</div>
										)}
								</TabsContent>

								<TabsContent value="stats" className="space-y-4">
									<div className="grid grid-cols-2 gap-4">
										<div className="text-center p-4 bg-gray-50 rounded-lg">
											<p className="text-2xl font-bold text-blue-600">
												{selectedVendor.totalProducts || 0}
											</p>
											<p className="text-sm text-gray-600">Total Products</p>
										</div>
										<div className="text-center p-4 bg-gray-50 rounded-lg">
											<p className="text-2xl font-bold text-green-600">
												{selectedVendor.totalCategories || 0}
											</p>
											<p className="text-sm text-gray-600">Categories</p>
										</div>
										<div className="text-center p-4 bg-gray-50 rounded-lg">
											<p className="text-2xl font-bold text-yellow-600">
												{selectedVendor.rating || 0}
											</p>
											<p className="text-sm text-gray-600">Avg Rating</p>
										</div>
										<div className="text-center p-4 bg-gray-50 rounded-lg">
											<p className="text-2xl font-bold text-purple-600">
												{selectedVendor.reviewCount || 0}
											</p>
											<p className="text-sm text-gray-600">Reviews</p>
										</div>
									</div>

									{selectedVendor.lastLoginAt && (
										<div className="text-center p-4 bg-gray-50 rounded-lg">
											<p className="text-sm text-gray-600">Last Login</p>
											<p className="text-sm font-medium">
												{formatDate(selectedVendor.lastLoginAt)}
											</p>
										</div>
									)}
								</TabsContent>
							</Tabs>
						</div>
					)}

					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setIsDetailDialogOpen(false)}>
							Close
						</Button>
						{selectedVendor && (
							<Button
								onClick={() =>
									navigate(`/admin/vendor/${selectedVendor._id}/edit`)
								}>
								<Edit className="h-4 w-4 mr-2" />
								Edit Vendor
							</Button>
						)}
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
};

export default AdminListVendors;
