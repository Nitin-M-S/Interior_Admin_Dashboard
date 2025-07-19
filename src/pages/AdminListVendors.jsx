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
import { Textarea } from '@/components/ui/textarea';
import {
	AlertCircle,
	CheckCircle,
	Edit,
	Eye,
	Mail,
	MapPin,
	Phone,
	RefreshCw,
	Trash2,
	Users,
} from 'lucide-react';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import {
	useAdminDeleteVendorMutation,
	useAdminUpdateVendorMutation,
	useAdminUpdateVendorStatusMutation,
	useGetAllVendorsQuery,
} from '../store/api';

const AdminListVendors = () => {
	const { isAuthenticated, admin } = useSelector((state) => state.auth);

	// Dialog states
	const [isViewModalOpen, setIsViewModalOpen] = useState(false);
	const [isEditModalOpen, setIsEditModalOpen] = useState(false);
	const [selectedVendor, setSelectedVendor] = useState(null);
	const [notification, setNotification] = useState(null);
	const [isUpdating, setIsUpdating] = useState(false);

	// Edit form data
	const [editData, setEditData] = useState({
		name: '',
		email: '',
		phone: '',
		businessDescription: '',
		address: '',
		city: '',
		pincode: '',
	});

	// API hooks - USING CORRECT ADMIN HOOKS
	const {
		data: vendorsRes,
		refetch,
		isLoading,
		error,
	} = useGetAllVendorsQuery();
	const [updateVendorStatus] = useAdminUpdateVendorStatusMutation();
	const [updateVendor] = useAdminUpdateVendorMutation();
	const [deleteVendor] = useAdminDeleteVendorMutation();

	// Process vendors data
	const vendors =
		vendorsRes?.data?.vendors || vendorsRes?.vendors || vendorsRes?.data || [];

	// Notification helper
	const addNotification = (notif) => {
		setNotification(notif);
		setTimeout(() => setNotification(null), notif.duration || 3000);
	};

	// Handle view vendor
	const handleViewVendor = (vendor) => {
		setSelectedVendor(vendor);
		setIsViewModalOpen(true);
	};

	// Handle edit vendor
	const handleEditVendor = (vendor) => {
		setSelectedVendor(vendor);
		setEditData({
			name: vendor.name || '',
			email: vendor.email || '',
			phone: vendor.phone || '',
			businessDescription: vendor.businessDescription || '',
			address: vendor.address || '',
			city: vendor.location?.city || '',
			pincode: vendor.location?.pincode || '',
		});
		setIsEditModalOpen(true);
	};

	// Handle delete vendor
	const handleDeleteVendor = async (vendorId, vendorName) => {
		if (
			!window.confirm(`Are you sure you want to delete vendor "${vendorName}"?`)
		) {
			return;
		}

		try {
			await deleteVendor(vendorId).unwrap();
			addNotification({
				type: 'success',
				message: 'Vendor deleted successfully',
				duration: 3000,
			});
			refetch();
		} catch (error) {
			console.error('Delete error:', error);
			addNotification({
				type: 'error',
				message: error.data?.message || 'Failed to delete vendor',
				duration: 5000,
			});
		}
	};

	// Handle form input change
	const handleInputChange = (field, value) => {
		setEditData((prev) => ({
			...prev,
			[field]: value,
		}));
	};

	// Handle form submit - FIXED TO USE CORRECT MUTATION
	const handleFormSubmit = async () => {
		if (!selectedVendor) return;

		setIsUpdating(true);
		try {
			// Prepare update data
			const updateData = {
				name: editData.name,
				email: editData.email,
				phone: editData.phone,
				businessDescription: editData.businessDescription,
				address: editData.address,
				location: {
					city: editData.city,
					pincode: editData.pincode,
				},
			};

			console.log('Updating vendor with data:', updateData);

			const result = await updateVendor({
				vendorId: selectedVendor._id,
				vendorData: updateData,
			}).unwrap();

			console.log('Update result:', result);

			addNotification({
				type: 'success',
				message: 'Vendor updated successfully',
				duration: 3000,
			});
			setIsEditModalOpen(false);
			refetch();
		} catch (error) {
			console.error('Update error:', error);
			addNotification({
				type: 'error',
				message:
					error.data?.message || error.message || 'Failed to update vendor',
				duration: 5000,
			});
		} finally {
			setIsUpdating(false);
		}
	};

	// Format location for display
	const formatLocation = (location) => {
		if (!location) return 'No location provided';

		const parts = [];
		if (location.city) parts.push(location.city);
		if (location.state) parts.push(location.state);
		if (location.pincode) parts.push(location.pincode);

		return parts.join(', ') || 'No location provided';
	};

	// Authentication check
	if (!isAuthenticated || !admin) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<Card className="w-full max-w-md">
					<CardHeader>
						<CardTitle className="text-center text-red-600">
							Access Denied
						</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-center text-gray-600">
							Please log in as an admin to access this page
						</p>
					</CardContent>
				</Card>
			</div>
		);
	}

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-center">
					<RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
					<p>Loading vendors...</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<Card className="w-full max-w-md">
					<CardHeader>
						<CardTitle className="text-center text-red-600">
							Error Loading Vendors
						</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-center text-gray-600">
							{error.message || 'Failed to load vendors'}
						</p>
					</CardContent>
				</Card>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex justify-between items-center">
				<div>
					<h1 className="text-3xl font-bold">Vendor Management</h1>
					<p className="text-gray-600">
						Manage all vendors on the platform ({vendors.length} total)
					</p>
				</div>
			</div>

			{/* Notification */}
			{notification && (
				<div
					className={`p-4 rounded-md border-l-4 ${
						notification.type === 'success'
							? 'bg-green-50 border-green-400 text-green-700'
							: 'bg-red-50 border-red-400 text-red-700'
					}`}>
					<div className="flex items-center">
						{notification.type === 'success' ? (
							<CheckCircle className="h-5 w-5 mr-3" />
						) : (
							<AlertCircle className="h-5 w-5 mr-3" />
						)}
						{notification.message}
					</div>
				</div>
			)}

			{/* Vendors List */}
			<Card>
				<CardHeader>
					<CardTitle>All Vendors ({vendors.length})</CardTitle>
				</CardHeader>
				<CardContent>
					{vendors.length === 0 ? (
						<div className="text-center py-8">
							<Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
							<h3 className="text-lg font-medium text-gray-900 mb-2">
								No vendors found
							</h3>
							<p className="text-gray-500">
								No vendors have been registered yet.
							</p>
						</div>
					) : (
						<div className="space-y-4">
							{vendors.map((vendor) => (
								<div
									key={vendor._id}
									className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
									<div className="flex justify-between items-start">
										<div className="flex-1">
											{/* <div className="flex items-center gap-3 mb-2">
												<h3 className="font-medium text-lg">{vendor.name}</h3>
												<Badge
													variant={
														vendor.status === 'active'
															? 'default'
															: vendor.status === 'pending'
															? 'secondary'
															: 'destructive'
													}>
													{vendor.status}
												</Badge>
											</div> */}

											<div className="space-y-1 text-sm text-gray-600">
												<div className="flex items-center gap-2">
													<Mail className="h-4 w-4" />
													<span>{vendor.email}</span>
												</div>
												{vendor.phone && (
													<div className="flex items-center gap-2">
														<Phone className="h-4 w-4" />
														<span>{vendor.phone}</span>
													</div>
												)}
												<div className="flex items-center gap-2">
													<MapPin className="h-4 w-4" />
													<span>{formatLocation(vendor.location)}</span>
												</div>
											</div>

											{vendor.businessDescription && (
												<p className="text-gray-600 mt-2 text-sm">
													{vendor.businessDescription}
												</p>
											)}
										</div>

										<div className="flex items-center gap-2 ml-4">
											<Button
												variant="outline"
												size="sm"
												onClick={() => handleViewVendor(vendor)}>
												<Eye className="h-4 w-4" />
											</Button>
											<Button
												variant="outline"
												size="sm"
												onClick={() => handleEditVendor(vendor)}>
												<Edit className="h-4 w-4" />
											</Button>
											<Button
												variant="outline"
												size="sm"
												onClick={() =>
													handleDeleteVendor(vendor._id, vendor.name)
												}
												className="text-red-600 hover:text-red-700">
												<Trash2 className="h-4 w-4" />
											</Button>
										</div>
									</div>
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>

			{/* View Vendor Dialog */}
			<Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Vendor Details</DialogTitle>
					</DialogHeader>
					{selectedVendor && (
						<div className="space-y-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label className="font-semibold">Name</Label>
									<p>{selectedVendor.name}</p>
								</div>
								<div>
									<Label className="font-semibold">Status</Label>
									<Badge
										variant={
											selectedVendor.status === 'active'
												? 'default'
												: 'secondary'
										}>
										{selectedVendor.status}
									</Badge>
								</div>
							</div>

							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label className="font-semibold">Email</Label>
									<p>{selectedVendor.email}</p>
								</div>
								<div>
									<Label className="font-semibold">Phone</Label>
									<p>{selectedVendor.phone || 'Not provided'}</p>
								</div>
							</div>

							<div>
								<Label className="font-semibold">Location</Label>
								<p>{formatLocation(selectedVendor.location)}</p>
							</div>

							{selectedVendor.businessDescription && (
								<div>
									<Label className="font-semibold">Business Description</Label>
									<p>{selectedVendor.businessDescription}</p>
								</div>
							)}

							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label className="font-semibold">Joined</Label>
									<p>
										{new Date(selectedVendor.createdAt).toLocaleDateString()}
									</p>
								</div>
								<div>
									<Label className="font-semibold">Last Updated</Label>
									<p>
										{new Date(selectedVendor.updatedAt).toLocaleDateString()}
									</p>
								</div>
							</div>
						</div>
					)}
					<DialogFooter>
						<Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
							Close
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Edit Vendor Dialog */}
			<Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Edit Vendor</DialogTitle>
					</DialogHeader>
					<div className="space-y-4">
						<div className="grid grid-cols-2 gap-4">
							<div>
								<Label htmlFor="name">Name</Label>
								<Input
									id="name"
									value={editData.name}
									onChange={(e) => handleInputChange('name', e.target.value)}
									disabled={isUpdating}
								/>
							</div>
							<div>
								<Label htmlFor="email">Email</Label>
								<Input
									id="email"
									type="email"
									value={editData.email}
									onChange={(e) => handleInputChange('email', e.target.value)}
									disabled={isUpdating}
								/>
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div>
								<Label htmlFor="phone">Phone</Label>
								<Input
									id="phone"
									value={editData.phone}
									onChange={(e) => handleInputChange('phone', e.target.value)}
									disabled={isUpdating}
								/>
							</div>
							<div>
								<Label htmlFor="city">City</Label>
								<Input
									id="city"
									value={editData.city}
									onChange={(e) => handleInputChange('city', e.target.value)}
									disabled={isUpdating}
								/>
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div>
								<Label htmlFor="pincode">Pincode</Label>
								<Input
									id="pincode"
									value={editData.pincode}
									onChange={(e) => handleInputChange('pincode', e.target.value)}
									disabled={isUpdating}
								/>
							</div>
							<div>
								<Label htmlFor="address">Address</Label>
								<Input
									id="address"
									value={editData.address}
									onChange={(e) => handleInputChange('address', e.target.value)}
									disabled={isUpdating}
								/>
							</div>
						</div>

						<div>
							<Label htmlFor="businessDescription">Business Description</Label>
							<Textarea
								id="businessDescription"
								value={editData.businessDescription}
								onChange={(e) =>
									handleInputChange('businessDescription', e.target.value)
								}
								rows={3}
								disabled={isUpdating}
							/>
						</div>
					</div>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setIsEditModalOpen(false)}
							disabled={isUpdating}>
							Cancel
						</Button>
						<Button onClick={handleFormSubmit} disabled={isUpdating}>
							{isUpdating ? (
								<>
									<RefreshCw className="h-4 w-4 mr-2 animate-spin" />
									Updating...
								</>
							) : (
								'Update Vendor'
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
};

export default AdminListVendors;
