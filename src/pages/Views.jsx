import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Eye, TrendingUp, Users } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useVendor } from '../context/VendorContext';

const Views = () => {
	const { getDashboardStats, loading, error, isAuthenticated } = useVendor();
	const [viewStats, setViewStats] = useState([]);
	const [analyticsData, setAnalyticsData] = useState(null);

	useEffect(() => {
		if (!isAuthenticated) return;

		const fetchAnalyticsData = async () => {
			try {
				const dashStats = getDashboardStats();

				const stats = [
					{
						title: 'Total Views',
						value: '125,439',
						change: '+15%',
						icon: Eye,
						color: 'text-blue-600',
					},
					{
						title: 'Unique Visitors',
						value: '45,231',
						change: '+8%',
						icon: Users,
						color: 'text-green-600',
					},
					{
						title: 'Avg. Session',
						value: '4m 32s',
						change: '+12%',
						icon: Clock,
						color: 'text-purple-600',
					},
					{
						title: 'Growth Rate',
						value: '23.5%',
						change: '+2.1%',
						icon: TrendingUp,
						color: 'text-orange-600',
					},
				];

				setViewStats(stats);
				setAnalyticsData(dashStats);
			} catch (error) {
				console.error('Failed to fetch analytics data:', error);
			}
		};

		fetchAnalyticsData();
	}, [getDashboardStats, isAuthenticated]);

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

	if (error) {
		return (
			<div className="space-y-6">
				<div className="text-center py-8">
					<p className="text-red-600">Error loading analytics: {error}</p>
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
									<p className="text-sm text-green-600 mt-1 flex items-center">
										<TrendingUp className="w-3 h-3 mr-1" />
										{stat.change} from last month
									</p>
								</div>
								<div className="p-3 rounded-full bg-gray-50">
									<stat.icon className={`w-6 h-6 ${stat.color}`} />
								</div>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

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
							<div className="flex items-center justify-between">
								<div>
									<p className="font-medium text-gray-900">
										Modern Kitchen Design
									</p>
									<p className="text-sm text-gray-500">Category: Kitchen</p>
								</div>
								<div className="flex items-center space-x-2">
									<Eye className="w-4 h-4 text-gray-400" />
									<span className="text-sm text-gray-600">2,345 views</span>
								</div>
							</div>
							<div className="flex items-center justify-between">
								<div>
									<p className="font-medium text-gray-900">
										Luxury Bedroom Setup
									</p>
									<p className="text-sm text-gray-500">Category: Bedroom</p>
								</div>
								<div className="flex items-center space-x-2">
									<Eye className="w-4 h-4 text-gray-400" />
									<span className="text-sm text-gray-600">1,876 views</span>
								</div>
							</div>
							<div className="flex items-center justify-between">
								<div>
									<p className="font-medium text-gray-900">
										Contemporary Living Room
									</p>
									<p className="text-sm text-gray-500">Category: Living Room</p>
								</div>
								<div className="flex items-center space-x-2">
									<Eye className="w-4 h-4 text-gray-400" />
									<span className="text-sm text-gray-600">1,654 views</span>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>User Engagement</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							<div className="flex items-center justify-between">
								<span className="text-sm font-medium text-gray-600">
									Page Views
								</span>
								<span className="text-sm font-bold text-gray-900">125,439</span>
							</div>
							<div className="flex items-center justify-between">
								<span className="text-sm font-medium text-gray-600">
									Unique Visitors
								</span>
								<span className="text-sm font-bold text-gray-900">45,231</span>
							</div>
							<div className="flex items-center justify-between">
								<span className="text-sm font-medium text-gray-600">
									Bounce Rate
								</span>
								<span className="text-sm font-bold text-gray-900">32.5%</span>
							</div>
							<div className="flex items-center justify-between">
								<span className="text-sm font-medium text-gray-600">
									Session Duration
								</span>
								<span className="text-sm font-bold text-gray-900">4m 32s</span>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
};

export default Views;
