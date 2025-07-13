// src/pages/VendorDashboard.jsx
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
	AlertCircle,
	ArrowUpRight,
	Eye,
	Home,
	MessageSquare,
	Package,
	Palette,
	Plus,
	Star,
	TrendingUp,
	Users,
} from 'lucide-react';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

// Redux API imports
import {
	useGetAnalyticsDataQuery,
	useGetMyProductsQuery,
	useGetMyReviewsQuery,
	useGetVendorAvailableCategoriesQuery,
	useGetVendorProfileQuery,
} from '../store/api';

const VendorDashboard = () => {
	const navigate = useNavigate();
	const { isAuthenticated } = useSelector((state) => state.auth);

	// API calls
	const { data: vendorData } = useGetVendorProfileQuery(undefined, {
		skip: !isAuthenticated,
	});
	const { data: productsData } = useGetMyProductsQuery(
		{ limit: 1000 },
		{
			skip: !isAuthenticated,
		}
	);
	const { data: categoriesData } = useGetVendorAvailableCategoriesQuery(
		undefined,
		{
			skip: !isAuthenticated,
		}
	);
	const { data: reviewsData } = useGetMyReviewsQuery(
		{ limit: 1000 },
		{
			skip: !isAuthenticated,
		}
	);

	// ✅ Add analytics API for percentage calculations
	const { data: analyticsData } = useGetAnalyticsDataQuery('month', {
		skip: !isAuthenticated,
	});

	const vendor = vendorData?.data?.vendor;
	const products = useMemo(
		() => productsData?.data?.products || [],
		[productsData]
	);
	const categories = useMemo(
		() => categoriesData?.data || [],
		[categoriesData]
	);
	const reviews = useMemo(() => {
		return Array.isArray(reviewsData?.data)
			? reviewsData.data
			: reviewsData?.data?.reviews || [];
	}, [reviewsData]);

	// ✅ Dynamic percentage calculation function
	const calculatePercentageChange = (current, previous) => {
		if (!previous || previous === 0) {
			return current > 0 ? `+${current}` : '0';
		}
		const change = ((current - previous) / previous) * 100;
		const sign = change >= 0 ? '+' : '';
		return `${sign}${Math.round(change)}%`;
	};

	// ✅ Dynamic stats with calculated percentages
	const stats = useMemo(() => {
		const totalProducts = products.length;
		const totalCategories = categories.length;
		const totalReviews = reviews.length;
		const averageRating = vendor?.rating
			? parseFloat(vendor.rating).toFixed(1)
			: '0.0';

		// Get previous period data from analytics
		const analytics = analyticsData?.data;
		const previousProducts = analytics?.previousPeriod?.products || 0;
		const previousCategories = analytics?.previousPeriod?.categories || 0;
		const previousReviews = analytics?.previousPeriod?.reviews || 0;
		const previousRating = analytics?.previousPeriod?.rating || 0;

		return [
			{
				title: 'Total Designs',
				value: totalProducts.toString(),
				change: calculatePercentageChange(totalProducts, previousProducts),
				icon: Home,
				color: 'text-blue-600',
				bgColor: 'bg-blue-50',
			},
			{
				title: 'Design Categories',
				value: totalCategories.toString(),
				change: calculatePercentageChange(totalCategories, previousCategories),
				icon: Palette,
				color: 'text-green-600',
				bgColor: 'bg-green-50',
			},
			{
				title: 'Total Reviews',
				value: totalReviews.toString(),
				change: calculatePercentageChange(totalReviews, previousReviews),
				icon: MessageSquare,
				color: 'text-purple-600',
				bgColor: 'bg-purple-50',
			},
			{
				title: 'Avg. Rating',
				value: averageRating,
				change: calculatePercentageChange(
					parseFloat(averageRating),
					previousRating
				),
				icon: Star,
				color: 'text-yellow-600',
				bgColor: 'bg-yellow-50',
			},
		];
	}, [products, categories, reviews, vendor, analyticsData]);

	// ✅ Recent activities - NO FALLBACK DATA
	const recentActivities = useMemo(() => {
		const activities = [];

		// Add recent products
		products.slice(0, 2).forEach((product, index) => {
			activities.push({
				id: product._id || `product-${index}`,
				type: 'Design',
				title: `New ${product.name || 'Design'} added`,
				vendor: vendor?.name || 'Your Business',
				time: new Date(product.createdAt).toLocaleDateString() || 'Recently',
				status: 'active',
			});
		});

		// Add recent reviews
		reviews.slice(0, 2).forEach((review, index) => {
			activities.push({
				id: review._id || `review-${index}`,
				type: 'Review',
				title: `${review.rating || 5}-star review received`,
				vendor: vendor?.name || 'Your Business',
				time: new Date(review.createdAt).toLocaleDateString() || 'Recently',
				status: 'pending',
			});
		});

		// ✅ NO FALLBACK - Return only real activities
		return activities.slice(0, 4);
	}, [products, reviews, vendor]);

	// ✅ Top products - NO FALLBACK DATA
	const topProducts = useMemo(() => {
		if (products.length === 0) {
			return []; // ✅ Return empty array instead of fake data
		}

		return products
			.sort((a, b) => (b.views || 0) - (a.views || 0))
			.slice(0, 4)
			.map((product, index) => ({
				id: product._id || product.id,
				name: product.name || product.title || `Product ${index + 1}`,
				category: product.category || 'Design',
				views: product.views || 0,
				rating: parseFloat(product.rating || vendor?.rating || 0).toFixed(1),
				price: product.price
					? `₹${product.price.toLocaleString('en-IN')}`
					: 'Quote',
				image:
					product.images?.[0] || product.image || '/api/placeholder/100/100',
			}));
	}, [products, vendor]);

	const handleQuickAction = (action) => {
		switch (action) {
			case 'add-design':
				navigate('/vendor/add-product');
				break;
			case 'add-designer':
				navigate('/vendor/profile');
				break;
			case 'add-category':
				navigate('/vendor/add-category');
				break;
			case 'view-analytics':
				navigate('/vendor/analytics');
				break;
			default:
				break;
		}
	};

	return (
		<div className="space-y-6">
			{/* Page Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-2xl font-bold text-gray-900">
						Interior Design Dashboard
					</h1>
					<p className="text-gray-600 mt-1">
						Welcome back{vendor?.name ? `, ${vendor.name}` : ''}! Here's what's
						happening with your design platform.
					</p>
				</div>
				<div className="flex space-x-3">
					<Button
						variant="outline"
						size="sm"
						onClick={() => navigate('/vendor/views')}>
						<Eye className="w-4 h-4 mr-2" />
						View Reports
					</Button>
					<Button size="sm" onClick={() => handleQuickAction('add-design')}>
						<Plus className="w-4 h-4 mr-2" />
						Add New Design
					</Button>
				</div>
			</div>

			{/* ✅ Show notification if no products */}
			{products.length === 0 && (
				<Card className="border-orange-200 bg-orange-50">
					<CardContent className="p-6">
						<div className="flex items-center space-x-4">
							<AlertCircle className="h-8 w-8 text-orange-600" />
							<div>
								<h3 className="text-lg font-semibold text-orange-900">
									No Products Found
								</h3>
								<p className="text-orange-700 mt-1">
									You haven't added any products yet. Start by adding your first
									design to showcase your work.
								</p>
								<Button
									className="mt-3"
									onClick={() => handleQuickAction('add-design')}>
									<Plus className="w-4 h-4 mr-2" />
									Add Your First Product
								</Button>
							</div>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
				{stats.map((stat, index) => (
					<Card key={index} className="border-0 shadow-sm">
						<CardContent className="p-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm font-medium text-gray-600">
										{stat.title}
									</p>
									<p className="text-2xl font-bold text-gray-900 mt-1">
										{stat.value}
									</p>
									{/* ✅ Only show percentage if it's meaningful */}
									{stat.change !== '0' && stat.change !== '+0' && (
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

			{/* Main Content Grid */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Recent Activities */}
				<Card className="lg:col-span-2">
					<CardHeader>
						<CardTitle className="flex items-center justify-between">
							<span>Recent Activities</span>
							{recentActivities.length > 0 && (
								<Button variant="ghost" size="sm">
									View All
									<ArrowUpRight className="w-4 h-4 ml-1" />
								</Button>
							)}
						</CardTitle>
					</CardHeader>
					<CardContent>
						{/* ✅ Show message if no activities */}
						{recentActivities.length === 0 ? (
							<div className="text-center py-12">
								<Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
								<h3 className="text-lg font-medium text-gray-900 mb-2">
									No Recent Activities
								</h3>
								<p className="text-gray-500 mb-4">
									Start adding products and engaging with customers to see
									activities here.
								</p>
								<Button onClick={() => handleQuickAction('add-design')}>
									<Plus className="w-4 h-4 mr-2" />
									Add Your First Product
								</Button>
							</div>
						) : (
							<div className="space-y-4">
								{recentActivities.map((activity) => (
									<div
										key={activity.id}
										className="flex items-center justify-between p-4 border rounded-lg">
										<div className="flex items-center space-x-4">
											<div className="w-2 h-2 bg-blue-500 rounded-full"></div>
											<div>
												<p className="font-medium text-gray-900">
													{activity.title}
												</p>
												<p className="text-sm text-gray-600">
													{activity.vendor}
												</p>
											</div>
										</div>
										<div className="flex items-center space-x-3">
											<Badge
												variant={
													activity.status === 'active'
														? 'default'
														: activity.status === 'pending'
														? 'secondary'
														: 'outline'
												}>
												{activity.status}
											</Badge>
											<span className="text-sm text-gray-500">
												{activity.time}
											</span>
										</div>
									</div>
								))}
							</div>
						)}
					</CardContent>
				</Card>

				{/* Top Products */}
				<Card>
					<CardHeader>
						<CardTitle>Top Products</CardTitle>
					</CardHeader>
					<CardContent>
						{/* ✅ Show message if no products */}
						{topProducts.length === 0 ? (
							<div className="text-center py-8">
								<Star className="h-8 w-8 text-gray-400 mx-auto mb-3" />
								<h4 className="font-medium text-gray-900 mb-2">
									No Products Yet
								</h4>
								<p className="text-sm text-gray-500 mb-4">
									Add products to see your top performers here.
								</p>
								<Button
									size="sm"
									onClick={() => handleQuickAction('add-design')}>
									<Plus className="w-4 h-4 mr-2" />
									Add Product
								</Button>
							</div>
						) : (
							<div className="space-y-4">
								{topProducts.map((product, index) => (
									<div
										key={product.id}
										className="flex items-center justify-between">
										<div className="flex items-center space-x-3">
											<div className="relative">
												<div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center absolute -top-1 -left-1 z-10">
													<span className="text-xs font-medium text-blue-600">
														{index + 1}
													</span>
												</div>
												<Avatar className="w-10 h-10">
													<img
														src={product.image}
														alt={product.name}
														className="w-full h-full object-cover rounded-full"
													/>
												</Avatar>
											</div>
											<div>
												<p className="font-medium text-gray-900">
													{product.name}
												</p>
												<p className="text-xs text-gray-500">
													{product.category}
												</p>
												<p className="text-sm text-gray-600">
													{product.views} views
												</p>
											</div>
										</div>
										<div className="text-right">
											<p className="font-medium text-gray-900">
												{product.price}
											</p>
											<div className="flex items-center space-x-1">
												<Star className="w-3 h-3 text-yellow-500 fill-current" />
												<span className="text-sm text-gray-600">
													{product.rating}
												</span>
											</div>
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
							onClick={() => handleQuickAction('add-design')}>
							<Home className="w-6 h-6 mb-2" />
							<span>Add Design</span>
						</Button>
						<Button
							variant="outline"
							className="h-20 flex flex-col"
							onClick={() => handleQuickAction('add-designer')}>
							<Users className="w-6 h-6 mb-2" />
							<span>Edit Profile</span>
						</Button>
						<Button
							variant="outline"
							className="h-20 flex flex-col"
							onClick={() => handleQuickAction('add-category')}>
							<Palette className="w-6 h-6 mb-2" />
							<span>Add Category</span>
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

export default VendorDashboard;
