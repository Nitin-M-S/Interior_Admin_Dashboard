// src/pages/Views.jsx
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
	AlertCircle,
	ArrowUpRight,
	Clock,
	Eye,
	MessageSquare,
	Package,
	Palette,
	Plus,
	Star,
	TrendingUp,
	Users,
	X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import {
	useGetCategoryBreakdownQuery,
	useGetMyMessagesQuery,
	useGetMyProductsQuery,
	useGetMyReviewsQuery,
	useGetVendorDashboardQuery,
	useGetVendorProfileQuery,
} from '../store/api';

const CategoryAnalytics = ({ categoryStats, onViewDetails }) => {
	return (
		<Card className="border-0 shadow-sm">
			<CardHeader className="pb-3">
				<div className="flex items-center justify-between">
					<CardTitle className="text-lg font-semibold">
						Category Analytics
					</CardTitle>
					<Button
						variant="ghost"
						size="sm"
						onClick={onViewDetails}
						className="text-blue-600 hover:text-blue-700">
						Detailed View
						<ArrowUpRight className="w-4 h-4 ml-1" />
					</Button>
				</div>
			</CardHeader>
			<CardContent>
				<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
					<div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
						<div>
							<p className="text-sm font-medium text-gray-600">
								Platform Categories
							</p>
							<p className="text-2xl font-bold text-blue-600">
								{categoryStats.generalCategoriesCount}
							</p>
						</div>
						<Palette className="w-8 h-8 text-blue-500" />
					</div>

					<div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
						<div>
							<p className="text-sm font-medium text-gray-600">
								Custom Categories
							</p>
							<p className="text-2xl font-bold text-green-600">
								{categoryStats.customCategoriesCount}
							</p>
						</div>
						<Plus className="w-8 h-8 text-green-500" />
					</div>

					<div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
						<div>
							<p className="text-sm font-medium text-gray-600">Total Active</p>
							<p className="text-2xl font-bold text-purple-600">
								{categoryStats.totalCategories}
							</p>
						</div>
						<TrendingUp className="w-8 h-8 text-purple-500" />
					</div>
				</div>
			</CardContent>
		</Card>
	);
};

// Category Details Modal for Views
const CategoryAnalyticsModal = ({ onClose }) => {
	const { data: categoryData, isLoading } = useGetCategoryBreakdownQuery();

	if (isLoading) {
		return (
			<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
				<div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
					<div className="text-center">
						<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
						<p className="text-gray-600">Loading category analytics...</p>
					</div>
				</div>
			</div>
		);
	}

	const { categories } = categoryData?.data || {
		summary: {},
		categories: { registered: [], custom: [] },
	};

	return (
		<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
			<div className="bg-white rounded-lg max-w-5xl w-full mx-4 max-h-[90vh] overflow-hidden">
				<div className="flex items-center justify-between p-6 border-b">
					<h2 className="text-xl font-semibold">
						Category Performance Analytics
					</h2>
					<Button variant="ghost" size="sm" onClick={onClose} className="p-2">
						<X className="w-4 h-4" />
					</Button>
				</div>

				<div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
					<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
						<div>
							<h3 className="text-lg font-semibold mb-4 flex items-center">
								<Palette className="w-5 h-5 mr-2 text-blue-600" />
								Platform Categories Analytics
							</h3>
							<div className="space-y-3">
								{categories.registered?.length > 0 ? (
									categories.registered.map((category) => (
										<div
											key={category._id}
											className="p-4 bg-gray-50 rounded-lg">
											<div className="flex items-center justify-between mb-2">
												<span className="font-medium text-gray-900">
													{category.title}
												</span>
												<span className="text-sm font-medium text-blue-600">
													{category.productCount || 0} products
												</span>
											</div>
											<p className="text-sm text-gray-600 mb-2">
												{category.description}
											</p>
											<div className="flex items-center space-x-4 text-xs text-gray-500">
												<span>Platform Category</span>
												<span>•</span>
												<span>Active</span>
											</div>
										</div>
									))
								) : (
									<div className="text-center py-8">
										<Palette className="w-12 h-12 text-gray-400 mx-auto mb-3" />
										<p className="text-gray-500">
											No platform categories registered
										</p>
									</div>
								)}
							</div>
						</div>

						<div>
							<h3 className="text-lg font-semibold mb-4 flex items-center">
								<Plus className="w-5 h-5 mr-2 text-green-600" />
								Custom Categories Analytics
							</h3>
							<div className="space-y-3">
								{categories.custom?.length > 0 ? (
									categories.custom.map((category) => (
										<div
											key={category._id}
											className="p-4 bg-gray-50 rounded-lg">
											<div className="flex items-center justify-between mb-2">
												<span className="font-medium text-gray-900">
													{category.title}
												</span>
												<span className="text-sm font-medium text-green-600">
													{category.productCount || 0} products
												</span>
											</div>
											<p className="text-sm text-gray-600 mb-2">
												{category.description}
											</p>
											<div className="flex items-center space-x-4 text-xs text-gray-500">
												<span>Custom Category</span>
												<span>•</span>
												<span>Your Creation</span>
											</div>
										</div>
									))
								) : (
									<div className="text-center py-8">
										<Plus className="w-12 h-12 text-gray-400 mx-auto mb-3" />
										<p className="text-gray-500">
											No custom categories created
										</p>
									</div>
								)}
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

const Views = () => {
	const { isAuthenticated } = useSelector((state) => state.auth);
	const [showCategoryAnalytics, setShowCategoryAnalytics] = useState(false);

	// ✅ Your actual existing API calls
	const { data: vendorData, isLoading: vendorLoading } =
		useGetVendorProfileQuery(undefined, { skip: !isAuthenticated });

	const { data: dashboardData } = useGetVendorDashboardQuery(undefined, {
		skip: !isAuthenticated,
	});

	const { data: productsData, isLoading: productsLoading } =
		useGetMyProductsQuery({ limit: 1000 }, { skip: !isAuthenticated });

	const { data: reviewsData, isLoading: reviewsLoading } = useGetMyReviewsQuery(
		{ limit: 1000 },
		{ skip: !isAuthenticated }
	);

	const { data: messagesData, isLoading: messagesLoading } =
		useGetMyMessagesQuery({ limit: 1000 }, { skip: !isAuthenticated });

	const loading =
		vendorLoading || productsLoading || reviewsLoading || messagesLoading;

	// ✅ NEW: Get category statistics from dashboard
	const categoryStats = useMemo(() => {
		const dashboardStats = dashboardData?.data?.stats?.categoryStats;
		return {
			generalCategoriesCount: dashboardStats?.generalCategoriesCount || 0,
			customCategoriesCount: dashboardStats?.customCategoriesCount || 0,
			totalCategories: dashboardStats?.totalCategories || 0,
		};
	}, [dashboardData]);

	// ✅ Transform your real backend data into analytics-style display
	const viewStats = useMemo(() => {
		const vendor = vendorData?.data?.vendor;
		const products = productsData?.data?.products || [];
		const reviews = reviewsData?.data?.reviews || reviewsData?.data || [];
		const messages = messagesData?.data?.messages || [];

		// Calculate total views from all products (if products have views field)
		// const totalProductViews = products.reduce(
		// 	(sum, product) => sum + (product.views || 0),
		// 	0
		// );

		return [
			{
				title: 'Total Products',
				value: products.length.toString(),
				change: 'N/A', // Can't calculate without historical data
				icon: Package,
				color: 'text-blue-600',
			},
			{
				title: 'Total Reviews',
				value: reviews.length.toString(),
				change: 'N/A',
				icon: Star,
				color: 'text-green-600',
			},
			{
				title: 'Messages',
				value: messages.length.toString(),
				change: 'N/A',
				icon: MessageSquare,
				color: 'text-purple-600',
			},
			{
				title: 'Avg. Rating',
				value: vendor?.rating ? parseFloat(vendor.rating).toFixed(1) : '0.0',
				change: 'N/A',
				icon: TrendingUp,
				color: 'text-orange-600',
			},
		];
	}, [vendorData, productsData, reviewsData, messagesData]);

	// ✅ Top performing products based on views (if available)
	const topPerformingContent = useMemo(() => {
		const products = productsData?.data?.products || [];

		return products
			.filter((product) => product.views && product.views > 0)
			.sort((a, b) => (b.views || 0) - (a.views || 0))
			.slice(0, 3)
			.map((product) => ({
				name: product.name || product.title || 'Untitled Design',
				category: product.category || 'Design',
				views: (product.views || 0).toLocaleString(),
			}));
	}, [productsData]);

	// ✅ Engagement metrics from available data
	const engagementMetrics = useMemo(() => {
		const products = productsData?.data?.products || [];
		const reviews = reviewsData?.data?.reviews || reviewsData?.data || [];
		const messages = messagesData?.data?.messages || [];
		const vendor = vendorData?.data?.vendor;

		// const totalViews = products.reduce(
		// 	(sum, product) => sum + (product.views || 0),
		// 	0
		// );

		return {
			totalProducts: products.length.toLocaleString(),
			totalReviews: reviews.length.toLocaleString(),
			totalMessages: messages.length.toLocaleString(),
			averageRating: vendor?.rating
				? parseFloat(vendor.rating).toFixed(1)
				: '0.0',
		};
	}, [vendorData, productsData, reviewsData, messagesData]);

	if (!isAuthenticated) {
		return (
			<div className="space-y-6">
				<div className="text-center py-8">
					<p className="text-red-600">Please log in to access analytics</p>
				</div>
			</div>
		);
	}

	if (loading) {
		return (
			<div className="space-y-6">
				<div className="text-center py-8">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
					<p className="mt-4 text-gray-600">Loading analytics...</p>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			{/* Page Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
					<p className="text-gray-600 mt-1">
						Monitor your platform's traffic and engagement metrics.
					</p>
				</div>
				<div className="flex items-center space-x-2">
					<Button variant="outline" size="sm">
						Export Data
					</Button>
					<Button size="sm">
						<TrendingUp className="w-4 h-4 mr-2" />
						Generate Report
					</Button>
				</div>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				{viewStats.map((stat, index) => (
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
									<p className="text-sm text-gray-500 mt-1">{stat.change}</p>
								</div>
								<div className="p-3 rounded-full bg-gray-50">
									<stat.icon className={`w-6 h-6 ${stat.color}`} />
								</div>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			{/* ✅ NEW: Category Analytics */}
			<CategoryAnalytics
				categoryStats={categoryStats}
				onViewDetails={() => setShowCategoryAnalytics(true)}
			/>

			{/* Analytics Charts Placeholder */}
			<Card>
				<CardHeader>
					<CardTitle>Traffic Overview</CardTitle>
				</CardHeader>
				<CardContent className="h-64 flex items-center justify-center">
					<div className="text-center">
						<TrendingUp className="w-12 h-12 mx-auto text-gray-400 mb-4" />
						<h3 className="text-lg font-medium text-gray-900 mb-2">
							Analytics Chart
						</h3>
						<p className="text-gray-500">Chart Component Will Be Added Here</p>
					</div>
				</CardContent>
			</Card>

			{/* Additional Analytics Cards */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<Card>
					<CardHeader>
						<CardTitle>Top Performing Content</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{topPerformingContent.length > 0 ? (
								topPerformingContent.map((content, index) => (
									<div
										key={index}
										className="flex items-center justify-between">
										<div>
											<p className="font-medium text-gray-900">
												{content.name}
											</p>
											<p className="text-sm text-gray-500">
												Category: {content.category}
											</p>
										</div>
										<div className="flex items-center space-x-2">
											<Eye className="w-4 h-4 text-gray-400" />
											<span className="text-sm text-gray-600">
												{content.views} views
											</span>
										</div>
									</div>
								))
							) : (
								<div className="text-center py-4">
									<p className="text-gray-500">No view data available yet</p>
									<p className="text-xs text-gray-400 mt-1">
										Add view tracking to products for detailed analytics
									</p>
								</div>
							)}
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Business Metrics</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							<div className="flex items-center justify-between">
								<span className="text-sm font-medium text-gray-600">
									Total Products
								</span>
								<span className="text-sm font-bold text-gray-900">
									{engagementMetrics.totalProducts}
								</span>
							</div>
							<div className="flex items-center justify-between">
								<span className="text-sm font-medium text-gray-600">
									Total Reviews
								</span>
								<span className="text-sm font-bold text-gray-900">
									{engagementMetrics.totalReviews}
								</span>
							</div>
							<div className="flex items-center justify-between">
								<span className="text-sm font-medium text-gray-600">
									Messages Received
								</span>
								<span className="text-sm font-bold text-gray-900">
									{engagementMetrics.totalMessages}
								</span>
							</div>
							<div className="flex items-center justify-between">
								<span className="text-sm font-medium text-gray-600">
									Average Rating
								</span>
								<span className="text-sm font-bold text-gray-900">
									{engagementMetrics.averageRating} ⭐
								</span>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* ✅ NEW: Category Analytics Modal */}
			{showCategoryAnalytics && (
				<CategoryAnalyticsModal
					onClose={() => setShowCategoryAnalytics(false)}
				/>
			)}
		</div>
	);
};

export default Views;
