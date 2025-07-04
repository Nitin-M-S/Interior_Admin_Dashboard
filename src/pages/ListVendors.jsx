import { Avatar } from '@/components/ui/avatar';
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
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
	Ban,
	BarChart3,
	Calendar,
	Edit,
	Eye,
	Filter,
	Mail,
	MapPin,
	MessageSquare,
	MoreVertical,
	Package,
	Phone,
	Plus,
	Search,
	Star,
	Trash2,
	TrendingUp,
	Users,
} from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAdmin } from '../context/AdminContext';

const ListVendors = () => {
	const navigate = useNavigate();
	const { vendors } = useAdmin();
	const [searchQuery, setSearchQuery] = useState('');
	const [selectedTab, setSelectedTab] = useState('all');
	const [sortBy, setSortBy] = useState('newest');
	const [editingVendor, setEditingVendor] = useState(null);
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const [messageDialog, setMessageDialog] = useState({
		open: false,
		vendor: null,
	});
	const [message, setMessage] = useState('');

	// Filter vendors based on search and tab
	const filteredVendors = vendors.filter((vendor) => {
		const matchesSearch =
			vendor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
			vendor.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
			vendor.description.toLowerCase().includes(searchQuery.toLowerCase());

		const matchesTab = selectedTab === 'all' || vendor.status === selectedTab;

		return matchesSearch && matchesTab;
	});

	// Sort vendors
	const sortedVendors = [...filteredVendors].sort((a, b) => {
		switch (sortBy) {
			case 'newest':
				return new Date(b.joinedDate) - new Date(a.joinedDate);
			case 'oldest':
				return new Date(a.joinedDate) - new Date(b.joinedDate);
			case 'rating':
				return b.rating - a.rating;
			case 'revenue':
				return (
					parseInt(b.monthlyRevenue.replace(/[₹,]/g, '')) -
					parseInt(a.monthlyRevenue.replace(/[₹,]/g, ''))
				);
			case 'projects':
				return b.totalProjects - a.totalProjects;
			default:
				return 0;
		}
	});

	const getStatusColor = (status) => {
		switch (status) {
			case 'active':
				return 'bg-green-100 text-green-800';
			case 'pending':
				return 'bg-yellow-100 text-yellow-800';
			case 'inactive':
				return 'bg-red-100 text-red-800';
			default:
				return 'bg-gray-100 text-gray-800';
		}
	};

	const totalStats = {
		totalVendors: vendors.length,
		activeVendors: vendors.filter((v) => v.status === 'active').length,
		pendingVendors: vendors.filter((v) => v.status === 'pending').length,
		totalRevenue: vendors.reduce(
			(sum, v) => sum + parseInt(v.monthlyRevenue.replace(/[₹,]/g, '')),
			0
		),
		avgRating: (
			vendors.reduce((sum, v) => sum + v.rating, 0) / vendors.length
		).toFixed(1),
	};

	const handleEdit = (vendor) => {
		setEditingVendor({ ...vendor });
		setIsEditDialogOpen(true);
	};

	const handleSaveEdit = () => {
		// In a real app, you'd update the vendor in your backend/context
		console.log('Saving vendor:', editingVendor);
		setIsEditDialogOpen(false);
		setEditingVendor(null);
		// You could add a success message here
	};

	const handleSendMessage = (vendor) => {
		setMessageDialog({ open: true, vendor });
		setMessage('');
	};

	const handleSubmitMessage = () => {
		console.log('Sending message to:', messageDialog.vendor.name);
		console.log('Message:', message);
		setMessageDialog({ open: false, vendor: null });
		setMessage('');
		// You could add a success message here
	};

	const handleSuspendVendor = (vendor) => {
		if (window.confirm(`Are you sure you want to suspend ${vendor.name}?`)) {
			console.log('Suspending vendor:', vendor.name);
			// Update vendor status logic here
		}
	};

	const handleDeleteVendor = (vendor) => {
		if (
			window.confirm(
				`Are you sure you want to delete ${vendor.name}? This action cannot be undone.`
			)
		) {
			console.log('Deleting vendor:', vendor.name);
			// Delete vendor logic here
		}
	};

	return (
		<div className="space-y-6">
			{/* Breadcrumb */}
			<div className="flex items-center space-x-2 text-sm text-gray-600">
				<span>Admin</span>
				<span>/</span>
				<span className="text-gray-900 font-medium">List Vendors</span>
			</div>

			{/* Page Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-2xl font-bold text-gray-900">
						Vendor Management
					</h1>
					<p className="text-gray-600 mt-1">
						Manage and monitor all vendors on your platform.
					</p>
				</div>
				<Button onClick={() => navigate('/admin/add-vendor')}>
					<Plus className="w-4 h-4 mr-2" />
					Add New Vendor
				</Button>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Total Vendors</p>
								<p className="text-2xl font-bold">{totalStats.totalVendors}</p>
							</div>
							<Users className="w-8 h-8 text-blue-500" />
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Active</p>
								<p className="text-2xl font-bold text-green-600">
									{totalStats.activeVendors}
								</p>
							</div>
							<div className="w-3 h-3 bg-green-500 rounded-full"></div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Pending</p>
								<p className="text-2xl font-bold text-yellow-600">
									{totalStats.pendingVendors}
								</p>
							</div>
							<div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Total Revenue</p>
								<p className="text-2xl font-bold">
									₹{(totalStats.totalRevenue / 100000).toFixed(1)}L
								</p>
							</div>
							<TrendingUp className="w-8 h-8 text-green-500" />
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Avg Rating</p>
								<p className="text-2xl font-bold">{totalStats.avgRating}</p>
							</div>
							<Star className="w-8 h-8 text-yellow-500" />
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Filters and Search */}
			<Card>
				<CardContent className="p-4">
					<div className="flex flex-col md:flex-row gap-4 items-center justify-between">
						<Tabs
							value={selectedTab}
							onValueChange={setSelectedTab}
							className="w-full md:w-auto">
							<TabsList>
								<TabsTrigger value="all">All ({vendors.length})</TabsTrigger>
								<TabsTrigger value="active">
									Active ({totalStats.activeVendors})
								</TabsTrigger>
								<TabsTrigger value="pending">
									Pending ({totalStats.pendingVendors})
								</TabsTrigger>
								<TabsTrigger value="inactive">Inactive</TabsTrigger>
							</TabsList>
						</Tabs>

						<div className="flex gap-4 items-center w-full md:w-auto">
							<div className="relative flex-1 md:w-80">
								<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
								<Input
									placeholder="Search vendors..."
									value={searchQuery}
									onChange={(e) => setSearchQuery(e.target.value)}
									className="pl-10"
								/>
							</div>

							<select
								className="px-3 py-2 border rounded-lg text-sm"
								value={sortBy}
								onChange={(e) => setSortBy(e.target.value)}>
								<option value="newest">Newest First</option>
								<option value="oldest">Oldest First</option>
								<option value="rating">Highest Rated</option>
								<option value="revenue">Highest Revenue</option>
								<option value="projects">Most Projects</option>
							</select>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Vendors List */}
			<div className="grid gap-6">
				{sortedVendors.length === 0 ? (
					<Card>
						<CardContent className="p-8 text-center">
							<p className="text-gray-500">
								No vendors found matching your criteria.
							</p>
						</CardContent>
					</Card>
				) : (
					sortedVendors.map((vendor) => (
						<Card key={vendor.id} className="hover:shadow-lg transition-shadow">
							<CardContent className="p-6">
								<div className="flex items-start justify-between">
									<div className="flex items-start space-x-4 flex-1">
										<Avatar className="w-16 h-16">
											<img
												src={vendor.avatar}
												alt={vendor.name}
												className="w-full h-full object-cover"
											/>
										</Avatar>

										<div className="flex-1">
											<div className="flex items-start justify-between">
												<div className="flex-1">
													<div className="flex items-center space-x-3">
														<h3 className="text-lg font-semibold text-gray-900">
															{vendor.name}
														</h3>
														<Badge className={getStatusColor(vendor.status)}>
															{vendor.status}
														</Badge>
													</div>

													<p className="text-gray-600 mt-1">
														{vendor.description}
													</p>

													<div className="flex items-center space-x-6 mt-3 text-sm text-gray-500">
														<div className="flex items-center space-x-1">
															<MapPin className="w-4 h-4" />
															<span>{vendor.location}</span>
														</div>
														<div className="flex items-center space-x-1">
															<Star className="w-4 h-4 text-yellow-500 fill-current" />
															<span>
																{vendor.rating} ({vendor.totalReviews} reviews)
															</span>
														</div>
														<div className="flex items-center space-x-1">
															<Calendar className="w-4 h-4" />
															<span>
																Joined{' '}
																{new Date(vendor.joinedDate).getFullYear()}
															</span>
														</div>
													</div>

													<div className="flex items-center space-x-6 mt-2 text-sm text-gray-500">
														<div className="flex items-center space-x-1">
															<Mail className="w-4 h-4" />
															<span>{vendor.email}</span>
														</div>
														<div className="flex items-center space-x-1">
															<Phone className="w-4 h-4" />
															<span>{vendor.phone}</span>
														</div>
														<div className="flex items-center space-x-1">
															<span>Last active: {vendor.lastActive}</span>
														</div>
													</div>

													<div className="flex items-center space-x-2 mt-3">
														<span className="text-sm text-gray-600">
															Specializes in:
														</span>
														<div className="flex flex-wrap gap-1">
															{vendor.specializations.map((spec) => (
																<Badge
																	key={spec}
																	variant="secondary"
																	className="text-xs">
																	{spec}
																</Badge>
															))}
														</div>
													</div>

													{/* Stats Row */}
													<div className="grid grid-cols-4 gap-4 mt-4 p-4 bg-gray-50 rounded-lg">
														<div className="text-center">
															<p className="text-lg font-semibold text-gray-900">
																{vendor.totalProjects}
															</p>
															<p className="text-xs text-gray-600">Projects</p>
														</div>
														<div className="text-center">
															<p className="text-lg font-semibold text-gray-900">
																{vendor.totalProducts}
															</p>
															<p className="text-xs text-gray-600">Products</p>
														</div>
														<div className="text-center">
															<p className="text-lg font-semibold text-gray-900">
																{vendor.monthlyRevenue}
															</p>
															<p className="text-xs text-gray-600">Revenue</p>
														</div>
														<div className="text-center">
															<p
																className={`text-lg font-semibold ${
																	vendor.growth.startsWith('+')
																		? 'text-green-600'
																		: 'text-red-600'
																}`}>
																{vendor.growth}
															</p>
															<p className="text-xs text-gray-600">Growth</p>
														</div>
													</div>
												</div>
											</div>
										</div>
									</div>

									<div className="flex items-center space-x-2">
										<Link to={`/admin/vendor/${vendor.id}`}>
											<Button variant="outline" size="sm">
												<Eye className="w-4 h-4 mr-2" />
												View
											</Button>
										</Link>
										<Button
											variant="outline"
											size="sm"
											onClick={() => handleEdit(vendor)}>
											<Edit className="w-4 h-4 mr-2" />
											Edit
										</Button>
										<DropdownMenu>
											<DropdownMenuTrigger asChild>
												<Button variant="outline" size="sm">
													<MoreVertical className="w-4 h-4" />
												</Button>
											</DropdownMenuTrigger>
											<DropdownMenuContent>
												<DropdownMenuItem
													onClick={() => handleSendMessage(vendor)}>
													<MessageSquare className="w-4 h-4 mr-2" />
													Send Message
												</DropdownMenuItem>
												<DropdownMenuItem
													onClick={() =>
														navigate(`/admin/vendor/${vendor.id}`)
													}>
													<BarChart3 className="w-4 h-4 mr-2" />
													View Analytics
												</DropdownMenuItem>
												<DropdownMenuItem
													onClick={() => handleSuspendVendor(vendor)}>
													<Ban className="w-4 h-4 mr-2" />
													Suspend Account
												</DropdownMenuItem>
												<DropdownMenuItem
													className="text-red-600"
													onClick={() => handleDeleteVendor(vendor)}>
													<Trash2 className="w-4 h-4 mr-2" />
													Delete Vendor
												</DropdownMenuItem>
											</DropdownMenuContent>
										</DropdownMenu>
									</div>
								</div>
							</CardContent>
						</Card>
					))
				)}
			</div>

			{/* Edit Vendor Dialog */}
			<Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
				<DialogContent className="max-w-2xl">
					<DialogHeader>
						<DialogTitle>Edit Vendor: {editingVendor?.name}</DialogTitle>
					</DialogHeader>
					{editingVendor && (
						<div className="space-y-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label htmlFor="name">Business Name</Label>
									<Input
										id="name"
										value={editingVendor.name}
										onChange={(e) =>
											setEditingVendor({
												...editingVendor,
												name: e.target.value,
											})
										}
									/>
								</div>
								<div>
									<Label htmlFor="email">Email</Label>
									<Input
										id="email"
										type="email"
										value={editingVendor.email}
										onChange={(e) =>
											setEditingVendor({
												...editingVendor,
												email: e.target.value,
											})
										}
									/>
								</div>
							</div>
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label htmlFor="phone">Phone</Label>
									<Input
										id="phone"
										value={editingVendor.phone}
										onChange={(e) =>
											setEditingVendor({
												...editingVendor,
												phone: e.target.value,
											})
										}
									/>
								</div>
								<div>
									<Label htmlFor="location">Location</Label>
									<Input
										id="location"
										value={editingVendor.location}
										onChange={(e) =>
											setEditingVendor({
												...editingVendor,
												location: e.target.value,
											})
										}
									/>
								</div>
							</div>
							<div>
								<Label htmlFor="description">Description</Label>
								<Textarea
									id="description"
									value={editingVendor.description}
									onChange={(e) =>
										setEditingVendor({
											...editingVendor,
											description: e.target.value,
										})
									}
									rows={3}
								/>
							</div>
							<div>
								<Label htmlFor="status">Status</Label>
								<select
									id="status"
									className="w-full px-3 py-2 border rounded-lg"
									value={editingVendor.status}
									onChange={(e) =>
										setEditingVendor({
											...editingVendor,
											status: e.target.value,
										})
									}>
									<option value="active">Active</option>
									<option value="pending">Pending</option>
									<option value="inactive">Inactive</option>
								</select>
							</div>
						</div>
					)}
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setIsEditDialogOpen(false)}>
							Cancel
						</Button>
						<Button onClick={handleSaveEdit}>Save Changes</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Send Message Dialog */}
			<Dialog
				open={messageDialog.open}
				onOpenChange={(open) => setMessageDialog({ open, vendor: null })}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>
							Send Message to {messageDialog.vendor?.name}
						</DialogTitle>
					</DialogHeader>
					<div className="space-y-4">
						<div>
							<Label htmlFor="message">Message</Label>
							<Textarea
								id="message"
								placeholder="Type your message here..."
								value={message}
								onChange={(e) => setMessage(e.target.value)}
								rows={4}
							/>
						</div>
					</div>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setMessageDialog({ open: false, vendor: null })}>
							Cancel
						</Button>
						<Button onClick={handleSubmitMessage}>Send Message</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
};

export default ListVendors;
