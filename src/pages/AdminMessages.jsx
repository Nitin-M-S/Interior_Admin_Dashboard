import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
	Calendar,
	CheckCircle,
	Clock,
	Eye,
	Mail,
	MailOpen,
	MapPin,
	MessageSquare,
	Phone,
	Reply,
	Search,
	Send,
	User,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { baseApi } from '../store/api/baseApi';

const Messages = () => {
	const [searchQuery, setSearchQuery] = useState('');
	const [selectedTab, setSelectedTab] = useState('all');
	const [replyingTo, setReplyingTo] = useState(null);
	const [replyText, setReplyText] = useState('');
	const [filters, setFilters] = useState({
		page: 1,
		limit: 10,
		status: '',
		search: '',
	});

	// RTK Query hooks
	const {
		data: messagesData,
		isLoading: messagesLoading,
		error: messagesError,
		refetch: refetchMessages,
	} = baseApi.useGetMyMessagesQuery(filters);

	const {
		data: statsData,
		isLoading: statsLoading,
		error: statsError,
	} = baseApi.useGetMessageStatsQuery();

	const { data: unreadCountData, isLoading: unreadLoading } =
		baseApi.useGetUnreadCountQuery();

	const [markAsRead] = baseApi.useMarkMessageAsReadMutation();
	const [replyToMessage] = baseApi.useReplyToMessageMutation();

	// ✅ FIXED: Extract data based on actual backend response structure
	const messages = messagesData?.messages || [];
	const pagination = {
		totalPages: messagesData?.totalPages || 1,
		currentPage: messagesData?.currentPage || 1,
		total: messagesData?.total || 0,
	};

	// ✅ FIXED: Handle stats response (might be wrapped or direct)
	const messageStats = statsData?.data ||
		statsData || {
			overview: {
				totalMessages: 0,
				unreadMessages: 0,
				readMessages: 0,
				repliedMessages: 0,
			},
			timeBreakdown: {
				today: 0,
				thisWeek: 0,
				thisMonth: 0,
			},
		};

	const unreadCount =
		unreadCountData?.data?.unreadCount || unreadCountData?.unreadCount || 0;

	// ✅ FIXED: Process messages based on actual MongoDB structure
	const processedMessages = messages.map((message) => ({
		...message,
		user: {
			name: message.name || 'Anonymous', // ✅ Direct field from message document
			email: message.email || 'Not provided', // ✅ Direct field from message document
			phone: message.phone || 'Not provided', // ✅ Direct field from message document
			pincode: message.pincode || 'Not provided', // ✅ Direct field from message document
			profileImage: message.userId?.profileImage, // ✅ From populated userId if exists
			initial: message.name ? message.name[0].toUpperCase() : 'A',
		},
		product: {
			title:
				message.productId?.name ||
				message.productId?.title ||
				'General Inquiry',
		},
		// ✅ Handle reply structure properly
		replyMessage: message.reply?.message || null,
		repliedAt: message.reply?.repliedAt || null,
		hasReply: !!message.reply?.message,
	}));

	// Calculate stats from actual data if API stats are not available
	const calculateLocalStats = () => {
		const total = messages.length;
		const unread = messages.filter((m) => m.status === 'unread').length;
		const read = messages.filter((m) => m.status === 'read').length;
		const replied = messages.filter((m) => m.status === 'replied').length;
		const responseRate = total > 0 ? Math.round((replied / total) * 100) : 0;

		return {
			total,
			unread,
			read,
			replied,
			responseRate,
		};
	};

	const localStats = calculateLocalStats();

	// Filter messages based on search and tab
	const filteredMessages = processedMessages.filter((message) => {
		const matchesSearch =
			message.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
			message.message?.toLowerCase().includes(searchQuery.toLowerCase()) ||
			message.product?.title
				?.toLowerCase()
				.includes(searchQuery.toLowerCase()) ||
			message.user?.phone?.includes(searchQuery);

		const matchesTab =
			selectedTab === 'all' ||
			(selectedTab === 'unread' && message.status === 'unread') ||
			(selectedTab === 'read' && message.status === 'read') ||
			(selectedTab === 'replied' && message.status === 'replied');

		return matchesSearch && matchesTab;
	});

	// Handle tab change
	const handleTabChange = (tab) => {
		setSelectedTab(tab);
		setFilters((prev) => ({
			...prev,
			page: 1,
			status: tab === 'all' ? '' : tab,
		}));
	};

	// Handle mark as read
	const handleMarkAsRead = async (messageId) => {
		try {
			await markAsRead(messageId).unwrap();
			refetchMessages();
		} catch (error) {
			console.error('Failed to mark message as read:', error);
		}
	};

	// Handle reply submission
	const handleReplySubmit = async (messageId) => {
		try {
			await replyToMessage({
				messageId,
				replyMessage: replyText,
			}).unwrap();

			setReplyingTo(null);
			setReplyText('');
			refetchMessages();
		} catch (error) {
			console.error('Failed to reply to message:', error);
		}
	};

	// Update search with debounce
	useEffect(() => {
		const delayedSearch = setTimeout(() => {
			setFilters((prev) => ({ ...prev, search: searchQuery, page: 1 }));
		}, 300);

		return () => clearTimeout(delayedSearch);
	}, [searchQuery]);

	// ✅ Enhanced Debug useEffect
	useEffect(() => {
		console.log('🔍 MESSAGES DEBUG - Current State:');
		console.log('⏳ Loading:', messagesLoading);
		console.log('❌ Error:', messagesError);
		console.log('📡 Raw messagesData:', messagesData);

		if (messagesError) {
			console.error('🚨 MESSAGES ERROR DETAILS:', messagesError);
		}

		if (messagesData) {
			console.log('📊 ACTUAL API RESPONSE STRUCTURE:');
			console.log('Messages Array:', messagesData.messages);
			console.log('Pagination:', {
				totalPages: messagesData.totalPages,
				currentPage: messagesData.currentPage,
				total: messagesData.total,
			});

			if (messagesData.messages) {
				console.log('📋 MESSAGE OBJECTS LOADED:');
				console.log('Total Messages:', messagesData.messages.length);

				messagesData.messages.forEach((message, index) => {
					console.log(`📝 Message ${index + 1}:`, message);
					console.log(`   - ID: ${message._id}`);
					console.log(`   - User Name: ${message.name || 'N/A'}`);
					console.log(`   - User Email: ${message.email || 'N/A'}`);
					console.log(`   - Phone: ${message.phone || 'N/A'}`);
					console.log(`   - Message: "${message.message}"`);
					console.log(`   - Status: ${message.status}`);
					console.log(`   - Reply: ${message.reply?.message || 'None'}`);
					console.log(
						`   - Created: ${new Date(message.createdAt).toLocaleDateString()}`
					);
					console.log('---');
				});
			}
		}
	}, [messagesData, messagesLoading, messagesError]);

	const getStatusColor = (status) => {
		switch (status) {
			case 'unread':
				return 'bg-red-100 text-red-800';
			case 'read':
				return 'bg-blue-100 text-blue-800';
			case 'replied':
				return 'bg-green-100 text-green-800';
			default:
				return 'bg-gray-100 text-gray-800';
		}
	};

	const getStatusIcon = (status) => {
		switch (status) {
			case 'unread':
				return Mail;
			case 'read':
				return MailOpen;
			case 'replied':
				return CheckCircle;
			default:
				return MessageSquare;
		}
	};

	const formatDate = (dateString) => {
		return new Date(dateString).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
		});
	};

	const getUrgencyBadge = (createdAt) => {
		const messageAge = Date.now() - new Date(createdAt).getTime();
		const hoursOld = messageAge / (1000 * 60 * 60);

		if (hoursOld > 24) {
			return <Badge variant="destructive">Urgent</Badge>;
		} else if (hoursOld > 12) {
			return <Badge variant="secondary">Old</Badge>;
		}
		return null;
	};

	if (messagesLoading || statsLoading) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-center">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
					<p className="text-gray-600">Loading messages...</p>
				</div>
			</div>
		);
	}

	if (messagesError || statsError) {
		return (
			<div className="text-center p-8">
				<p className="text-red-600">
					Error loading messages:{' '}
					{messagesError?.message || statsError?.message}
				</p>
				<Button onClick={() => refetchMessages()} className="mt-4">
					Retry
				</Button>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<h1 className="text-2xl font-bold">Messages</h1>
				<p className="text-gray-600">View and manage customer inquiries</p>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-5 gap-4">
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium text-gray-600">
							Total Messages
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">
							{messageStats.overview?.totalMessages || localStats.total}
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium text-gray-600">
							Unread
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">
							{messageStats.overview?.unreadMessages || localStats.unread}
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium text-gray-600">
							Read
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">
							{messageStats.overview?.readMessages || localStats.read}
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium text-gray-600">
							Replied
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{messageStats.overview?.repliedMessages || localStats.replied}
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium text-gray-600">
							Response Rate
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">
							{localStats.responseRate}%
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Search */}
			<div className="flex items-center space-x-4">
				<div className="relative flex-1">
					<Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
					<Input
						placeholder="Search messages..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className="pl-10"
					/>
				</div>
			</div>

			{/* Tabs */}
			<Tabs value={selectedTab} onValueChange={handleTabChange}>
				<TabsList>
					<TabsTrigger value="all">All Messages</TabsTrigger>
					<TabsTrigger value="unread">
						Unread{' '}
						{localStats.unread > 0 && (
							<Badge className="ml-2">{localStats.unread}</Badge>
						)}
					</TabsTrigger>
					<TabsTrigger value="read">Read</TabsTrigger>
					<TabsTrigger value="replied">Replied</TabsTrigger>
				</TabsList>

				<TabsContent value={selectedTab} className="space-y-4">
					{filteredMessages.length === 0 ? (
						<Card>
							<CardContent className="p-8 text-center">
								<MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
								<p className="text-gray-600">
									No messages found matching your criteria.
								</p>
							</CardContent>
						</Card>
					) : (
						filteredMessages.map((message) => {
							const StatusIcon = getStatusIcon(message.status);
							return (
								<Card
									key={message._id}
									className={
										message.status === 'unread'
											? 'border-blue-200 bg-blue-50'
											: ''
									}>
									<CardHeader>
										<div className="flex items-start justify-between">
											<div className="flex items-center space-x-3">
												<Avatar className="h-12 w-12">
													<AvatarImage
														src={message.user?.profileImage || undefined}
														alt={message.user?.name || 'User'}
													/>
													<AvatarFallback className="bg-blue-500 text-white">
														{message.user?.initial || 'A'}
													</AvatarFallback>
												</Avatar>
												<div>
													<p className="font-semibold">{message.user?.name}</p>
													<p className="text-sm text-gray-600">
														{message.product?.title}
													</p>
													<p className="text-xs text-gray-500">
														{message.user?.email}
													</p>
												</div>
											</div>
											<div className="flex items-center space-x-2">
												<Badge className={getStatusColor(message.status)}>
													<StatusIcon className="h-3 w-3 mr-1" />
													{message.status.charAt(0).toUpperCase() +
														message.status.slice(1)}
												</Badge>
												{getUrgencyBadge(message.createdAt)}
											</div>
										</div>
									</CardHeader>
									<CardContent>
										<div className="space-y-4">
											<div>
												<p className="text-gray-800 mb-3">
													"{message.message}"
												</p>

												{/* Contact Information */}
												<div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
													<div className="flex items-center">
														<Phone className="h-4 w-4 mr-2" />
														<span>{message.user?.phone}</span>
													</div>
													<div className="flex items-center">
														<MapPin className="h-4 w-4 mr-2" />
														<span>{message.user?.pincode}</span>
													</div>
													<div className="flex items-center">
														<Calendar className="h-4 w-4 mr-2" />
														<span>{formatDate(message.createdAt)}</span>
													</div>
												</div>
											</div>

											{/* Vendor Reply */}
											{message.hasReply && (
												<div className="bg-green-50 border border-green-200 rounded-lg p-4">
													<p className="text-sm font-medium text-green-800 mb-2">
														Your Reply:
													</p>
													<p className="text-green-700">
														{message.replyMessage}
													</p>
													<p className="text-xs text-green-600 mt-2">
														Replied on {formatDate(message.repliedAt)}
													</p>
												</div>
											)}

											{/* Reply Form */}
											{!message.hasReply && (
												<div className="space-y-3">
													{replyingTo === message._id ? (
														<div className="space-y-3">
															<Textarea
																placeholder="Write your reply..."
																value={replyText}
																onChange={(e) => setReplyText(e.target.value)}
																className="min-h-[100px]"
															/>
															<div className="flex space-x-2">
																<Button
																	onClick={() => handleReplySubmit(message._id)}
																	disabled={!replyText.trim()}
																	size="sm">
																	<Send className="h-4 w-4 mr-2" />
																	Send Reply
																</Button>
																<Button
																	variant="outline"
																	onClick={() => {
																		setReplyingTo(null);
																		setReplyText('');
																	}}
																	size="sm">
																	Cancel
																</Button>
															</div>
														</div>
													) : (
														<Button
															variant="outline"
															onClick={() => setReplyingTo(message._id)}
															size="sm">
															<Reply className="h-4 w-4 mr-2" />
															Reply
														</Button>
													)}
												</div>
											)}

											{/* Actions */}
											<div className="flex space-x-2">
												{message.status === 'unread' && (
													<Button
														variant="outline"
														size="sm"
														onClick={() => handleMarkAsRead(message._id)}>
														<Eye className="h-4 w-4 mr-2" />
														Mark as Read
													</Button>
												)}

												{message.user?.phone &&
													message.user.phone !== 'Not provided' && (
														<Button
															variant="outline"
															size="sm"
															onClick={() =>
																window.open(
																	`tel:${message.user.phone}`,
																	'_self'
																)
															}>
															<Phone className="h-4 w-4 mr-2" />
														</Button>
													)}
											</div>
										</div>
									</CardContent>
								</Card>
							);
						})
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

export default Messages;
