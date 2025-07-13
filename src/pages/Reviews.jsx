import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
	Calendar,
	CheckCircle,
	Clock,
	Eye,
	MessageSquare,
	Search,
	Star,
	TrendingUp,
	XCircle,
} from 'lucide-react';
import React, { useState } from 'react';
import { useVendor } from '../context/VendorContext';

const Reviews = () => {
	const { reviews, loading, error } = useVendor();
	const [searchQuery, setSearchQuery] = useState('');
	const [selectedTab, setSelectedTab] = useState('all');

	const filteredReviews = reviews.filter((review) => {
		const matchesSearch =
			review.vendorName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
			review.clientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
			review.comment?.toLowerCase().includes(searchQuery.toLowerCase());

		const matchesTab = selectedTab === 'all' || review.status === selectedTab;

		return matchesSearch && matchesTab;
	});

	const reviewStats = {
		total: reviews.length,
		approved: reviews.filter((review) => review.status === 'approved').length,
		pending: reviews.filter((review) => review.status === 'pending').length,
		rejected: reviews.filter((review) => review.status === 'rejected').length,
		avgRating:
			reviews.length > 0
				? (
						reviews.reduce((sum, review) => sum + (review.rating || 0), 0) /
						reviews.length
				  ).toFixed(1)
				: 0,
	};

	const getStatusColor = (status) => {
		switch (status) {
			case 'approved':
				return 'bg-green-100 text-green-800';
			case 'pending':
				return 'bg-yellow-100 text-yellow-800';
			case 'rejected':
				return 'bg-red-100 text-red-800';
			default:
				return 'bg-gray-100 text-gray-800';
		}
	};

	const getStatusIcon = (status) => {
		switch (status) {
			case 'approved':
				return CheckCircle;
			case 'pending':
				return Clock;
			case 'rejected':
				return XCircle;
			default:
				return MessageSquare;
		}
	};

	const renderStars = (rating) => {
		return [...Array(5)].map((_, i) => (
			<Star
				key={i}
				className={`w-4 h-4 ${
					i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
				}`}
			/>
		));
	};

	if (loading) {
		return (
			<div className="space-y-6">
				<div className="text-center py-8">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
					<p className="mt-4 text-gray-600">Loading reviews...</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="space-y-6">
				<div className="text-center py-8">
					<p className="text-red-600">Error loading reviews: {error}</p>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			{/* Page Header */}
			<div>
				<h1 className="text-2xl font-bold text-gray-900">Reviews</h1>
				<p className="text-gray-600 mt-1">
					Monitor and manage customer reviews for all vendors.
				</p>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-5 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Total Reviews</p>
								<p className="text-2xl font-bold">{reviewStats.total}</p>
							</div>
							<MessageSquare className="w-8 h-8 text-blue-600" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Approved</p>
								<p className="text-2xl font-bold">{reviewStats.approved}</p>
							</div>
							<CheckCircle className="w-8 h-8 text-green-600" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Pending</p>
								<p className="text-2xl font-bold">{reviewStats.pending}</p>
							</div>
							<Clock className="w-8 h-8 text-yellow-600" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Rejected</p>
								<p className="text-2xl font-bold">{reviewStats.rejected}</p>
							</div>
							<XCircle className="w-8 h-8 text-red-600" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Avg Rating</p>
								<p className="text-2xl font-bold">{reviewStats.avgRating}</p>
							</div>
							<Star className="w-8 h-8 text-yellow-600" />
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Search */}
			<div className="relative">
				<Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
				<Input
					type="text"
					placeholder="Search reviews..."
					className="pl-10"
					value={searchQuery}
					onChange={(e) => setSearchQuery(e.target.value)}
				/>
			</div>

			{/* Reviews Content */}
			<Tabs value={selectedTab} onValueChange={setSelectedTab}>
				<TabsList>
					<TabsTrigger value="all">All Reviews</TabsTrigger>
					<TabsTrigger value="approved">Approved</TabsTrigger>
					<TabsTrigger value="pending">Pending</TabsTrigger>
					<TabsTrigger value="rejected">Rejected</TabsTrigger>
				</TabsList>

				<TabsContent value={selectedTab} className="space-y-4">
					{filteredReviews.length === 0 ? (
						<div className="text-center py-12">
							<MessageSquare className="w-12 h-12 mx-auto text-gray-400 mb-4" />
							<h3 className="text-lg font-medium text-gray-900 mb-2">
								No reviews found
							</h3>
							<p className="text-gray-500">
								No reviews found matching your criteria.
							</p>
						</div>
					) : (
						<div className="space-y-4">
							{filteredReviews.map((review) => {
								const StatusIcon = getStatusIcon(review.status);
								return (
									<Card
										key={review.id}
										className="hover:shadow-md transition-shadow">
										<CardContent className="p-6">
											<div className="flex items-start justify-between">
												<div className="flex-1">
													<div className="flex items-center justify-between mb-2">
														<div className="flex items-center space-x-2">
															<h3 className="font-semibold text-gray-900">
																Review for {review.vendorName}
															</h3>
															<Badge variant="outline" className="text-xs">
																{review.projectType}
															</Badge>
														</div>
														<div className="flex items-center space-x-2">
															<Badge className={getStatusColor(review.status)}>
																<StatusIcon className="w-3 h-3 mr-1" />
																{review.status}
															</Badge>
														</div>
													</div>

													<div className="flex items-center space-x-2 mb-3">
														<div className="flex items-center space-x-1">
															{renderStars(review.rating)}
														</div>
														<span className="text-sm text-gray-600">
															by {review.clientName}
														</span>
														<span className="text-sm text-gray-400">•</span>
														<div className="flex items-center space-x-1 text-sm text-gray-500">
															<Calendar className="w-3 h-3" />
															<span>{review.date}</span>
														</div>
													</div>

													<blockquote className="text-gray-700 italic border-l-4 border-gray-200 pl-4">
														"{review.comment}"
													</blockquote>
												</div>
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

export default Reviews;
