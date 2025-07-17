import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
	Calendar,
	Image as ImageIcon,
	MessageSquare,
	Search,
	Star,
	Trash2,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { baseApi, getCloudinaryUrl } from '../store/api/baseApi';

const Reviews = () => {
	const [searchQuery, setSearchQuery] = useState('');
	const [selectedTab, setSelectedTab] = useState('all');
	const [filters, setFilters] = useState({
		page: 1,
		limit: 10,
		rating: '',
	});

	// RTK Query hooks
	const {
		data: reviewsData,
		isLoading: reviewsLoading,
		error: reviewsError,
		refetch: refetchReviews,
	} = baseApi.useGetMyReviewsQuery(filters);

	const {
		data: statsData,
		isLoading: statsLoading,
		error: statsError,
	} = baseApi.useGetReviewStatsQuery();

	const [deleteReview] = baseApi.useDeleteReviewMutation();

	// Extract and process data from API responses
	const reviews = reviewsData?.data?.reviews || [];
	const pagination = reviewsData?.data?.pagination || {};
	const reviewStats = statsData?.data || {
		overview: {
			total: 0,
			unread: 0,
			read: 0,
			replied: 0,
		},
		ratingDistribution: {
			1: 0,
			2: 0,
			3: 0,
			4: 0,
			5: 0,
		},
	};

	// Process reviews to ensure proper data mapping
	// Process reviews to ensure proper data mapping
	const processedReviews = reviews.map((review) => ({
		...review,
		user: {
			name: review.userId?.name || 'Anonymous', // ✅ Fixed: use .name instead of .vendorName
			profileImage: review.user?.profileImage,
			initial: review.user?.name ? review.user.name[0].toUpperCase() : 'A',
		},
		product: {
			title: review.product?.title || 'Product',
		},
		reviewImages: review.images || [],
	}));

	// Filter reviews based on search and rating
	const filteredReviews = processedReviews.filter((review) => {
		const matchesSearch =
			review.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
			review.reviewText?.toLowerCase().includes(searchQuery.toLowerCase()) ||
			review.product?.title?.toLowerCase().includes(searchQuery.toLowerCase());

		const matchesTab =
			selectedTab === 'all' ||
			(selectedTab === 'high' && review.rating >= 4) ||
			(selectedTab === 'low' && review.rating <= 2);

		return matchesSearch && matchesTab;
	});
	// ✅ useEffect to inspect review objects and user data
	useEffect(() => {
		if (reviewsData?.data?.reviews) {
			console.log('🔍 REVIEW OBJECTS LOADED:');
			console.log('📊 Full API Response:', reviewsData);
			console.log('📋 Reviews Array:', reviewsData.data.reviews);

			// Log individual review objects to see user data structure
			reviewsData.data.reviews.forEach((review, index) => {
				console.log(`📝 Review ${index + 1}:`, review);
				console.log(`   - User Object:`, review.user);
				console.log(`   - User Name:`, review.user?.name);
				console.log(`   - User Profile Image:`, review.user?.profileImage);
				console.log(`   - Review Text:`, review.reviewText);
				console.log(`   - Rating:`, review.rating);
				console.log('---');
			});
		}
	}, [reviewsData]);

	// Calculate metrics from actual data
	const totalReviews = reviews.length;
	const avgRating =
		reviews.length > 0
			? (
					reviews.reduce((sum, review) => sum + (review.rating || 0), 0) /
					reviews.length
			  ).toFixed(1)
			: 0;
	const highRatingCount = reviews.filter((r) => r.rating >= 4).length;
	const lowRatingCount = reviews.filter((r) => r.rating <= 2).length;

	// Handle tab change
	const handleTabChange = (tab) => {
		setSelectedTab(tab);
		setFilters((prev) => ({
			...prev,
			page: 1,
			rating: tab === 'high' ? '4' : tab === 'low' ? '2' : '',
		}));
	};

	// Handle review deletion
	const handleDeleteReview = async (reviewId) => {
		try {
			await deleteReview(reviewId).unwrap();
			refetchReviews();
		} catch (error) {
			console.error('Failed to delete review:', error);
		}
	};

	const renderStars = (rating) => {
		return [...Array(5)].map((_, i) => (
			<Star
				key={i}
				size={16}
				className={
					i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
				}
			/>
		));
	};

	const formatDate = (dateString) => {
		return new Date(dateString).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
		});
	};

	// Render review images
	const renderReviewImages = (images) => {
		if (!images || images.length === 0) return null;

		return (
			<div className="flex gap-2 mt-3">
				{images.slice(0, 4).map((imageId, index) => (
					<div key={index} className="relative">
						<img
							src={getCloudinaryUrl(imageId, {
								transforms: 'w_100,h_100,c_fill,q_auto,f_auto',
							})}
							alt={`Review image ${index + 1}`}
							className="w-20 h-20 object-cover rounded-lg border"
							onError={(e) => {
								e.target.style.display = 'none';
							}}
						/>
						{index === 3 && images.length > 4 && (
							<div className="absolute inset-0 bg-black bg-opacity-50 rounded-lg flex items-center justify-center">
								<span className="text-white text-sm">+{images.length - 4}</span>
							</div>
						)}
					</div>
				))}
			</div>
		);
	};
	useEffect(() => {
		console.log('🔧 FILTERS CHANGED:', filters);
		console.log('🔍 SEARCH QUERY:', searchQuery);
		console.log('📑 SELECTED TAB:', selectedTab);
	}, [filters, searchQuery, selectedTab]);

	// ✅ useEffect to log errors for debugging
	useEffect(() => {
		if (reviewsError) {
			console.error('❌ REVIEWS ERROR:', reviewsError);
		}
		if (statsError) {
			console.error('❌ STATS ERROR:', statsError);
		}
	}, [reviewsError, statsError]);
	if (reviewsLoading || statsLoading) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-center">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
					<p className="text-gray-600">Loading reviews...</p>
				</div>
			</div>
		);
	}

	if (reviewsError || statsError) {
		return (
			<div className="text-center p-8">
				<p className="text-red-600">
					Error loading reviews: {reviewsError?.message || statsError?.message}
				</p>
				<Button onClick={() => refetchReviews()} className="mt-4">
					Retry
				</Button>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<h1 className="text-2xl font-bold">Reviews</h1>
				<p className="text-gray-600">View and manage customer reviews</p>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium text-gray-600">
							Total Reviews
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{totalReviews}</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium text-gray-600">
							Average Rating
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-yellow-600">
							{avgRating}
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium text-gray-600">
							High Ratings (4-5★)
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{highRatingCount}
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium text-gray-600">
							Low Ratings (1-2★)
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">
							{lowRatingCount}
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Search */}
			<div className="flex items-center space-x-4">
				<div className="relative flex-1">
					<Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
					<Input
						placeholder="Search reviews..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className="pl-10"
					/>
				</div>
			</div>

			{/* Tabs */}
			<Tabs value={selectedTab} onValueChange={handleTabChange}>
				<TabsList>
					<TabsTrigger value="all">All Reviews</TabsTrigger>
					<TabsTrigger value="high">High Ratings</TabsTrigger>
					<TabsTrigger value="low">Low Ratings</TabsTrigger>
				</TabsList>

				<TabsContent value={selectedTab} className="space-y-4">
					{filteredReviews.length === 0 ? (
						<Card>
							<CardContent className="p-8 text-center">
								<MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
								<p className="text-gray-600">
									No reviews found matching your criteria.
								</p>
							</CardContent>
						</Card>
					) : (
						filteredReviews.map((review) => (
							<Card key={review._id}>
								<CardHeader>
									<div className="flex items-start justify-between">
										<div className="flex items-center space-x-3">
											<Avatar className="h-12 w-12">
												<AvatarImage
													src={review.user?.profileImage || undefined}
													alt={review.user?.name || 'User'}
												/>
												<AvatarFallback className="bg-blue-500 text-white">
													{review.user?.initial || 'A'}
												</AvatarFallback>
											</Avatar>
											<div>
												<p className="font-semibold">{review.user?.name}</p>
												<p className="text-sm text-gray-600">
													{review.product?.title}
												</p>
											</div>
										</div>
										<div className="flex items-center space-x-2">
											<div className="flex items-center">
												{renderStars(review.rating)}
												<span className="ml-1 text-sm text-gray-600">
													({review.rating})
												</span>
											</div>
											<AlertDialog>
												<AlertDialogTrigger asChild>
													<Button variant="outline" size="sm">
														<Trash2 className="h-4 w-4 mr-1" />
														Delete
													</Button>
												</AlertDialogTrigger>
												<AlertDialogContent>
													<AlertDialogHeader>
														<AlertDialogTitle>Delete Review</AlertDialogTitle>
														<AlertDialogDescription>
															Are you sure you want to delete this review? This
															action cannot be undone.
														</AlertDialogDescription>
													</AlertDialogHeader>
													<AlertDialogFooter>
														<AlertDialogCancel>Cancel</AlertDialogCancel>
														<AlertDialogAction
															onClick={() => handleDeleteReview(review._id)}
															className="bg-red-600 hover:bg-red-700">
															Delete
														</AlertDialogAction>
													</AlertDialogFooter>
												</AlertDialogContent>
											</AlertDialog>
										</div>
									</div>
								</CardHeader>
								<CardContent>
									<div className="space-y-3">
										<div>
											<p className="text-gray-800 mb-2">
												"{review.reviewText}"
											</p>
											<div className="flex items-center text-sm text-gray-500">
												<Calendar className="h-4 w-4 mr-1" />
												{formatDate(review.createdAt)}
											</div>
										</div>

										{/* Review Images */}
										{renderReviewImages(review.reviewImages)}

										{/* Vendor Response (if exists) */}
										{review.vendorResponse && (
											<div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
												<p className="text-sm font-medium text-blue-800 mb-2">
													Your Previous Response:
												</p>
												<p className="text-blue-700">{review.vendorResponse}</p>
												<p className="text-xs text-blue-600 mt-2">
													Responded on {formatDate(review.responseDate)}
												</p>
											</div>
										)}
									</div>
								</CardContent>
							</Card>
						))
					)}
				</TabsContent>
			</Tabs>

			{/* Pagination */}
			{pagination?.totalPages > 1 && (
				<div className="flex justify-center space-x-2">
					<Button
						variant="outline"
						onClick={() =>
							setFilters((prev) => ({
								...prev,
								page: Math.max(1, prev.page - 1),
							}))
						}
						disabled={pagination.currentPage === 1}>
						Previous
					</Button>
					<span className="flex items-center px-4 py-2 text-sm">
						Page {pagination.currentPage} of {pagination.totalPages}
					</span>
					<Button
						variant="outline"
						onClick={() =>
							setFilters((prev) => ({
								...prev,
								page: Math.min(pagination.totalPages, prev.page + 1),
							}))
						}
						disabled={pagination.currentPage === pagination.totalPages}>
						Next
					</Button>
				</div>
			)}
		</div>
	);
};

export default Reviews;
