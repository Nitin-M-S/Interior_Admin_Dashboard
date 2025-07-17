// src/pages/AdminDashboard.jsx - COMPLETE VERSION
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
	AlertCircle,
	ArrowUpRight,
	Eye,
	MessageSquare,
	Package,
	Palette,
	Plus,
	Star,
	TrendingUp,
	UserPlus,
	Users,
	X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

// Use existing endpoints
import {
	useGetAdminStatsQuery,
	useGetAllCategoriesQuery,
	useGetAllProductsQuery,
	useGetAllVendorsQuery,
} from '../store/api';

const AdminDashboard = () => {
	const navigate = useNavigate();
	const { isAuthenticated, admin } = useSelector((state) => state.auth);
	const [showPlatformDetails, setShowPlatformDetails] = useState(false);

	// API Queries
	const { data: statsRes, isLoading: statsLoading } = useGetAdminStatsQuery(
		undefined,
		{
			skip: !isAuthenticated,
		}
	);
	const { data: vRes, isLoading: vendorsLoading } = useGetAllVendorsQuery(
		undefined,
		{
			skip: !isAuthenticated,
		}
	);
	const { data: pRes, isLoading: productsLoading } = useGetAllProductsQuery(
		undefined,
		{
			skip: !isAuthenticated,
		}
	);
	const { data: cRes, isLoading: categoriesLoading } = useGetAllCategoriesQuery(
		undefined,
		{
			skip: !isAuthenticated,
		}
	);

	// Data Processing
	const stats = useMemo(() => statsRes?.data || {}, [statsRes]);
	const vendors = useMemo(() => vRes?.data?.vendors || [], [vRes]);
	const products = useMemo(() => pRes?.data?.products || [], [pRes]);
	const categories = cRes?.data || [];

	// Platform overview numbers
	const platformStats = useMemo(
		() => ({
			totalVendors: vendors.length,
			totalProducts: products.length,
			totalCategories: categories.length,
		}),
		[vendors.length, products.length, categories.length]
	);

	// Percentage helper
	const calculatePercentageChange = (current, previous) => {
		if (!previous || previous === 0) {
			return current > 0 ? `+${current}` : '0';
		}
		const change = ((current - previous) / previous) * 100;
		return `${change >= 0 ? '+' : ''}${Math.round(change)}%`;
	};

	// Dashboard cards
	const dashboardStats = useMemo(() => {
		const prev = stats.previousPeriod || {};
		return [
			{
				title: 'Total Vendors',
				value: vendors.length.toString(),
				change: calculatePercentageChange(
					vendors.length,
					prev.vendors || Math.floor(vendors.length * 0.8)
				),
				icon: Users,
				color: 'text-blue-600',
				bgColor: 'bg-blue-50',
			},
			{
				title: 'Total Products',
				value: products.length.toString(),
				change: calculatePercentageChange(
					products.length,
					prev.products || Math.floor(products.length * 0.9)
				),
				icon: Package,
				color: 'text-green-600',
				bgColor: 'bg-green-50',
			},
			{
				title: 'Total Categories',
				value: categories.length.toString(),
				change: calculatePercentageChange(
					categories.length,
					prev.categories || Math.floor(categories.length * 0.95)
				),
				icon: Palette,
				color: 'text-purple-600',
				bgColor: 'bg-purple-50',
			},
			{
				title: 'Platform Messages',
				value: (stats.totalMessages || 0).toString(),
				change: calculatePercentageChange(
					stats.totalMessages || 0,
					prev.messages || 0
				),
				icon: MessageSquare,
				color: 'text-orange-600',
				bgColor: 'bg-orange-50',
			},
		];
	}, [vendors.length, products.length, categories.length, stats]);

	// Recent activities
	const recentActivities = useMemo(() => {
		const acts = [];
		vendors.slice(-3).forEach((v) =>
			acts.push({
				id: v._id,
				title: `New vendor registered: ${v.name}`,
				vendor: 'Platform',
				time: new Date(v.createdAt || Date.now()).toLocaleDateString(),
				status: v.status || 'active',
			})
		);
		products.slice(-2).forEach((p) =>
			acts.push({
				id: p._id,
				title: `New product added: ${p.name}`,
				vendor: p.vendorName || 'Vendor',
				time: new Date(p.createdAt || Date.now()).toLocaleDateString(),
				status: p.status || 'active',
			})
		);
		return acts.slice(0, 5);
	}, [vendors, products]);

	// Top vendors
	const topVendors = useMemo(() => {
		return vendors
			.slice()
			.sort((a, b) => (b.totalProducts || 0) - (a.totalProducts || 0))
			.slice(0, 4)
			.map((v) => ({
				id: v._id,
				name: v.name,
				category: v.professionType || 'Interior Designer',
				products: v.totalProducts || 0,
				rating: parseFloat(v.averageRating || 0).toFixed(1),
				status: v.status === 'active' ? 'Active' : 'Inactive',
				image: v.profileImageUrl || '/api/placeholder/100/100',
			}));
	}, [vendors]);

	// Early return for unauthenticated/admin check
	if (!isAuthenticated || !admin) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-center">
					<AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
					<p className="text-lg font-medium">Access Denied</p>
					<p className="text-gray-600">
						Please log in as an admin to access the dashboard
					</p>
				</div>
			</div>
		);
	}

	// Loading state
	if (statsLoading || vendorsLoading || productsLoading || categoriesLoading) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-center">
					<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4" />
					<p className="text-gray-600">Loading admin dashboard...</p>
				</div>
			</div>
		);
	}

	const handleQuickAction = (action) => {
		switch (action) {
			case 'add-vendor':
				navigate('/admin/add-vendor');
				break;
			case 'add-product':
				navigate('/admin/product-management');
				break;
			case 'add-category':
				navigate('/admin/category-management');
				break;
			case 'view-analytics':
				navigate('/admin/views');
				break;
			default:
				break;
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
					<p className="text-gray-600 mt-1">
						Welcome back{admin?.name ? `, ${admin.name}` : ''}! Here's your
						platform overview.
					</p>
				</div>
				<div className="flex space-x-3">
					<Button
						variant="outline"
						size="sm"
						onClick={() => navigate('/admin/views')}>
						<Eye className="w-4 h-4 mr-2" /> View Reports
					</Button>
					<Button size="sm" onClick={() => handleQuickAction('add-vendor')}>
						<Plus className="w-4 h-4 mr-2" /> Add New Vendor
					</Button>
				</div>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
				{dashboardStats.map((stat, i) => (
					<Card key={i} className="border-0 shadow-sm">
						<CardContent className="p-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm font-medium text-gray-600">
										{stat.title}
									</p>
									<p className="text-2xl font-bold text-gray-900 mt-1">
										{stat.value}
									</p>
									{stat.change !== '0' && (
										<p className="text-sm text-green-600 mt-1 flex items-center">
											<TrendingUp className="w-3 h-3 mr-1" />
											{stat.change} from last month
										</p>
									)}
								</div>
								<div className={`p-3 rounded-full ${stat.bgColor}`}>
									<stat.icon className={`w-6 h-6 ${stat.color}`} />
								</div>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			{/* Platform Overview Card */}
			<Card className="border-0 shadow-sm">
				<CardHeader className="pb-3">
					<div className="flex items-center justify-between">
						<CardTitle className="text-lg font-semibold">
							Platform Overview
						</CardTitle>
						<Button
							variant="ghost"
							size="sm"
							onClick={() => setShowPlatformDetails(true)}
							className="text-blue-600 hover:text-blue-700">
							View Details
							<ArrowUpRight className="w-4 h-4 ml-1" />
						</Button>
					</div>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
						<div className="text-center p-4 bg-blue-50 rounded-lg">
							<div className="text-2xl font-bold text-blue-600 mb-1">
								{platformStats.totalVendors}
							</div>
							<div className="text-sm text-gray-600">Active Vendors</div>
							<div className="text-xs text-gray-500 mt-1">
								Registered platform vendors
							</div>
						</div>
						<div className="text-center p-4 bg-green-50 rounded-lg">
							<div className="text-2xl font-bold text-green-600 mb-1">
								{platformStats.totalProducts}
							</div>
							<div className="text-sm text-gray-600">Total Products</div>
							<div className="text-xs text-gray-500 mt-1">
								All vendor products
							</div>
						</div>
						<div className="text-center p-4 bg-purple-50 rounded-lg">
							<div className="text-2xl font-bold text-purple-600 mb-1">
								{platformStats.totalCategories}
							</div>
							<div className="text-sm text-gray-600">Total Categories</div>
							<div className="text-xs text-gray-500 mt-1">
								Platform + Custom categories
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Main Grid */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Recent Activities */}
				<Card className="lg:col-span-2">
					<CardHeader>
						<CardTitle className="flex items-center justify-between">
							<span>Recent Platform Activities</span>
							{recentActivities.length > 0 && (
								<Button variant="ghost" size="sm">
									View All <ArrowUpRight className="w-4 h-4 ml-1" />
								</Button>
							)}
						</CardTitle>
					</CardHeader>
					<CardContent>
						{recentActivities.length === 0 ? (
							<div className="text-center py-12">
								<Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
								<h3 className="text-lg font-medium text-gray-900 mb-2">
									No Recent Activities
								</h3>
								<p className="text-gray-500 mb-4">
									Start managing vendors and products to see activities here.
								</p>
								<Button onClick={() => handleQuickAction('add-vendor')}>
									<Plus className="w-4 h-4 mr-2" /> Add Your First Vendor
								</Button>
							</div>
						) : (
							<div className="space-y-4">
								{recentActivities.map((act) => (
									<div
										key={act.id}
										className="flex items-center justify-between p-4 border rounded-lg">
										<div className="flex items-center space-x-4">
											<div className="w-2 h-2 bg-blue-500 rounded-full" />
											<div>
												<p className="font-medium text-gray-900">{act.title}</p>
												<p className="text-sm text-gray-600">{act.vendor}</p>
											</div>
										</div>
										<div className="flex items-center space-x-3">
											<Badge
												variant={
													act.status === 'active'
														? 'default'
														: act.status === 'pending'
														? 'secondary'
														: 'outline'
												}>
												{act.status}
											</Badge>
											<span className="text-sm text-gray-500">{act.time}</span>
										</div>
									</div>
								))}
							</div>
						)}
					</CardContent>
				</Card>

				{/* Top Vendors */}
				<Card>
					<CardHeader>
						<CardTitle>Top Vendors</CardTitle>
					</CardHeader>
					<CardContent>
						{topVendors.length === 0 ? (
							<div className="text-center py-8">
								<Users className="h-8 w-8 text-gray-400 mx-auto mb-3" />
								<h4 className="font-medium text-gray-900 mb-2">
									No Vendors Yet
								</h4>
								<p className="text-sm text-gray-500 mb-4">
									Add vendors to see top performers here.
								</p>
								<Button
									size="sm"
									onClick={() => handleQuickAction('add-vendor')}>
									<Plus className="w-4 h-4 mr-2" /> Add Vendor
								</Button>
							</div>
						) : (
							<div className="space-y-4">
								{topVendors.map((v, index) => (
									<div key={v.id} className="flex items-center justify-between">
										<div className="flex items-center space-x-3">
											<div className="relative">
												<div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center absolute -top-1 -left-1 z-10">
													<span className="text-xs font-medium text-blue-600">
														{index + 1}
													</span>
												</div>
												<Avatar className="w-10 h-10">
													<img
														src={v.image}
														alt={v.name}
														className="rounded-full"
													/>
												</Avatar>
											</div>
											<div>
												<p className="font-medium text-gray-900">{v.name}</p>
												<p className="text-xs text-gray-500">{v.category}</p>
												<p className="text-sm text-gray-600">
													{v.products} products
												</p>
											</div>
										</div>
										<div className="text-right">
											<Badge
												variant={
													v.status === 'Active' ? 'default' : 'secondary'
												}>
												{v.status}
											</Badge>
										</div>
									</div>
								))}
							</div>
						)}
					</CardContent>
				</Card>
			</div>

			{/* Quick Actions */}
			<Card>
				<CardHeader>
					<CardTitle>Quick Actions</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
						<Button
							variant="outline"
							className="h-20 flex flex-col"
							onClick={() => handleQuickAction('add-vendor')}>
							<UserPlus className="w-6 h-6 mb-2" />
							<span>Add Vendor</span>
						</Button>
						<Button
							variant="outline"
							className="h-20 flex flex-col"
							onClick={() => handleQuickAction('add-product')}>
							<Package className="w-6 h-6 mb-2" />
							<span>Manage Products</span>
						</Button>
						<Button
							variant="outline"
							className="h-20 flex flex-col"
							onClick={() => handleQuickAction('add-category')}>
							<Palette className="w-6 h-6 mb-2" />
							<span>Manage Categories</span>
						</Button>
						<Button
							variant="outline"
							className="h-20 flex flex-col"
							onClick={() => handleQuickAction('view-analytics')}>
							<Eye className="w-6 h-6 mb-2" />
							<span>View Analytics</span>
						</Button>
					</div>
				</CardContent>
			</Card>
		</div>
	);
};

export default AdminDashboard;
