// src/pages/VendorDetail.jsx
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
	ArrowLeft,
	Award,
	Briefcase,
	Calendar,
	Edit,
	Globe,
	Mail,
	MapPin,
	Phone,
	Save,
	Shield,
	Star,
	User,
	X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

// ✅ Import RTK Query hooks
import {
	useGetVendorProfileQuery,
	useUpdateVendorProfileMutation,
} from '../store/api';

const VendorDetail = () => {
	const navigate = useNavigate();
	const { isAuthenticated } = useSelector((state) => state.auth);

	// ✅ State for edit mode and comprehensive form data
	const [isEditing, setIsEditing] = useState(false);
	const [formData, setFormData] = useState({
		name: '',
		title: '',
		email: '',
		phone: '',
		about: '',
		professionType: '',
		license: '',
		location: {
			city: '',
			state: '',
			pincode: '',
		},
		categories: [],
		projectTypes: [],
		styles: [],
		languages: [],
		businessHighlights: [],
		credentials: [],
		budgetLevel: '',
	});

	// ✅ RTK Query hooks
	const {
		data: vendorData,
		error: vendorError,
		isLoading: vendorLoading,
		refetch: refetchVendor,
	} = useGetVendorProfileQuery(undefined, {
		skip: !isAuthenticated,
		refetchOnFocus: true,
		refetchOnMountOrArgChange: true,
	});

	const [updateVendorProfile, { isLoading: isUpdating }] =
		useUpdateVendorProfileMutation();

	// ✅ Extract vendor data
	const vendor = vendorData?.data?.vendor;

	// ✅ Initialize form data when vendor data loads
	useEffect(() => {
		if (vendor) {
			setFormData({
				name: vendor.name || '',
				title: vendor.title || '',
				email: vendor.email || '',
				phone: vendor.phone || '',
				about: vendor.about || '',
				professionType: vendor.professionType || '',
				license: vendor.license || '',
				location: {
					city: vendor.location?.city || '',
					state: vendor.location?.state || '',
					pincode: vendor.location?.pincode || '',
				},
				categories: vendor.categories || [],
				projectTypes: vendor.projectTypes || [],
				styles: vendor.styles || [],
				languages: vendor.languages || [],
				businessHighlights: vendor.businessHighlights || [],
				credentials: vendor.credentials || [],
				budgetLevel: vendor.budgetLevel || '',
			});
		}
	}, [vendor]);

	// ✅ Handle form input changes
	const handleInputChange = (field, value) => {
		if (field.includes('.')) {
			const [parent, child] = field.split('.');
			setFormData((prev) => ({
				...prev,
				[parent]: {
					...prev[parent],
					[child]: value,
				},
			}));
		} else {
			setFormData((prev) => ({
				...prev,
				[field]: value,
			}));
		}
	};

	// ✅ Handle array field changes
	const handleArrayFieldChange = (field, value) => {
		const arrayValue = value
			.split(',')
			.map((item) => item.trim())
			.filter(Boolean);
		setFormData((prev) => ({
			...prev,
			[field]: arrayValue,
		}));
	};

	// ✅ Handle profile update
	const handleUpdateProfile = async () => {
		try {
			console.log('🔄 Starting profile update...', formData);

			const result = await updateVendorProfile({
				profileData: formData,
				images: {},
			}).unwrap();

			console.log('✅ Profile updated:', result);

			// ✅ Force manual refetch after successful update
			await refetchVendor();

			setIsEditing(false);
			alert('Profile updated successfully!');
		} catch (error) {
			console.error('❌ Profile update error:', error);
			alert('Failed to update profile. Please try again.');
		}
	};

	// ✅ Handle cancel edit
	const handleCancelEdit = () => {
		setIsEditing(false);
		// Reset form data to original vendor data
		if (vendor) {
			setFormData({
				name: vendor.name || '',
				title: vendor.title || '',
				email: vendor.email || '',
				phone: vendor.phone || '',
				about: vendor.about || '',
				professionType: vendor.professionType || '',
				license: vendor.license || '',
				location: {
					city: vendor.location?.city || '',
					state: vendor.location?.state || '',
					pincode: vendor.location?.pincode || '',
				},
				categories: vendor.categories || [],
				projectTypes: vendor.projectTypes || [],
				styles: vendor.styles || [],
				languages: vendor.languages || [],
				businessHighlights: vendor.businessHighlights || [],
				credentials: vendor.credentials || [],
				budgetLevel: vendor.budgetLevel || '',
			});
		}
	};

	// ✅ Loading state
	if (vendorLoading) {
		return (
			<div className="space-y-6">
				<div className="text-center py-8">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
					<p className="mt-4 text-gray-600">Loading vendor profile...</p>
				</div>
			</div>
		);
	}

	// ✅ Error state
	if (vendorError) {
		return (
			<div className="space-y-6">
				<div className="text-center py-8">
					<p className="text-red-600">
						Error loading vendor profile: {vendorError.message}
					</p>
					<Button onClick={() => refetchVendor()} className="mt-4">
						Retry
					</Button>
				</div>
			</div>
		);
	}

	// ✅ No vendor state
	if (!vendor) {
		return (
			<div className="space-y-6">
				<div className="text-center py-12">
					<User className="w-16 h-16 mx-auto text-gray-400 mb-4" />
					<h2 className="text-xl font-semibold text-gray-900 mb-2">
						Vendor Profile Not Found
					</h2>
					<p className="text-gray-600 mb-4">
						Unable to load your vendor profile.
					</p>
					<Button onClick={() => navigate('/vendor/dashboard')}>
						<ArrowLeft className="w-4 h-4 mr-2" />
						Back to Dashboard
					</Button>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<Button
					variant="outline"
					onClick={() => navigate('/vendor/dashboard')}
					className="flex items-center space-x-2">
					<ArrowLeft className="w-4 h-4" />
					<span>Back to Dashboard</span>
				</Button>
				<div className="flex items-center space-x-2">
					{isEditing ? (
						<>
							<Button
								variant="outline"
								size="sm"
								onClick={handleCancelEdit}
								disabled={isUpdating}>
								<X className="w-4 h-4 mr-2" />
								Cancel
							</Button>
							<Button
								size="sm"
								onClick={handleUpdateProfile}
								disabled={isUpdating}>
								<Save className="w-4 h-4 mr-2" />
								{isUpdating ? 'Saving...' : 'Save Changes'}
							</Button>
						</>
					) : (
						<Button
							variant="outline"
							size="sm"
							onClick={() => setIsEditing(true)}>
							<Edit className="w-4 h-4 mr-2" />
							Edit Profile
						</Button>
					)}
				</div>
			</div>

			{/* Main Profile Tabs */}
			<Tabs defaultValue="basic" className="space-y-4">
				<TabsList className="grid w-full grid-cols-5">
					<TabsTrigger value="basic">Basic Info</TabsTrigger>
					<TabsTrigger value="professional">Professional</TabsTrigger>
					<TabsTrigger value="business">Business</TabsTrigger>
					<TabsTrigger value="specializations">Specializations</TabsTrigger>
					<TabsTrigger value="verification">Verification</TabsTrigger>
				</TabsList>

				{/* Basic Information Tab */}
				<TabsContent value="basic" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center space-x-2">
								<User className="w-5 h-5" />
								<span>Basic Information</span>
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-6">
							{/* Profile Picture and Name */}
							<div className="flex items-start space-x-6">
								<Avatar className="w-24 h-24">
									<img
										src={
											vendor.profileImageUrl ||
											vendor.images?.profileImage ||
											'/placeholder-avatar.jpg'
										}
										alt={vendor.name}
										className="w-full h-full object-cover rounded-full"
										onError={(e) => {
											e.target.src = '/placeholder-avatar.jpg';
										}}
									/>
								</Avatar>
								<div className="flex-1 space-y-4">
									<div className="flex items-center justify-between">
										<div className="space-y-1">
											{isEditing ? (
												<Input
													value={formData.name}
													onChange={(e) =>
														handleInputChange('name', e.target.value)
													}
													placeholder="Full Name"
													className="text-2xl font-bold"
												/>
											) : (
												<h1 className="text-2xl font-bold text-gray-900">
													{vendor.name}
												</h1>
											)}
											{isEditing ? (
												<Input
													value={formData.title}
													onChange={(e) =>
														handleInputChange('title', e.target.value)
													}
													placeholder="Professional Title"
													className="text-lg"
												/>
											) : (
												<p className="text-lg text-gray-600">{vendor.title}</p>
											)}
										</div>
										<div className="flex flex-col space-y-2">
											<Badge
												variant={
													vendor.status === 'active' ? 'default' : 'secondary'
												}>
												{vendor.status}
											</Badge>
											{vendor.isVerified && (
												<Badge variant="outline" className="text-green-600">
													<Shield className="w-3 h-3 mr-1" />
													Verified
												</Badge>
											)}
										</div>
									</div>

									{/* About Section */}
									<div>
										<Label className="text-sm font-medium">About</Label>
										{isEditing ? (
											<Textarea
												value={formData.about}
												onChange={(e) =>
													handleInputChange('about', e.target.value)
												}
												placeholder="Tell us about yourself and your work..."
												rows={4}
												className="mt-1"
											/>
										) : (
											<p className="text-gray-600 mt-1">
												{vendor.about || 'No description provided.'}
											</p>
										)}
									</div>
								</div>
							</div>

							{/* Contact Information */}
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div>
									<Label className="flex items-center space-x-2">
										<Mail className="w-4 h-4" />
										<span>Email</span>
									</Label>
									{isEditing ? (
										<Input
											value={formData.email}
											onChange={(e) =>
												handleInputChange('email', e.target.value)
											}
											placeholder="Email Address"
											type="email"
											className="mt-1"
										/>
									) : (
										<p className="text-gray-600 mt-1">{vendor.email}</p>
									)}
								</div>
								<div>
									<Label className="flex items-center space-x-2">
										<Phone className="w-4 h-4" />
										<span>Phone</span>
									</Label>
									{isEditing ? (
										<Input
											value={formData.phone}
											onChange={(e) =>
												handleInputChange('phone', e.target.value)
											}
											placeholder="Phone Number"
											className="mt-1"
										/>
									) : (
										<p className="text-gray-600 mt-1">{vendor.phone}</p>
									)}
								</div>
							</div>

							{/* Location Information */}
							<div>
								<Label className="flex items-center space-x-2 mb-3">
									<MapPin className="w-4 h-4" />
									<span>Location</span>
								</Label>
								<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
									<div>
										<Label className="text-sm">City</Label>
										{isEditing ? (
											<Input
												value={formData.location.city}
												onChange={(e) =>
													handleInputChange('location.city', e.target.value)
												}
												placeholder="City"
												className="mt-1"
											/>
										) : (
											<p className="text-gray-600 mt-1">
												{vendor.location?.city || 'Not specified'}
											</p>
										)}
									</div>
									<div>
										<Label className="text-sm">State</Label>
										{isEditing ? (
											<Input
												value={formData.location.state}
												onChange={(e) =>
													handleInputChange('location.state', e.target.value)
												}
												placeholder="State"
												className="mt-1"
											/>
										) : (
											<p className="text-gray-600 mt-1">
												{vendor.location?.state || 'Not specified'}
											</p>
										)}
									</div>
									<div>
										<Label className="text-sm">Pincode</Label>
										{isEditing ? (
											<Input
												value={formData.location.pincode}
												onChange={(e) =>
													handleInputChange('location.pincode', e.target.value)
												}
												placeholder="Pincode"
												className="mt-1"
											/>
										) : (
											<p className="text-gray-600 mt-1">
												{vendor.location?.pincode || 'Not specified'}
											</p>
										)}
									</div>
								</div>
							</div>

							{/* Member Since */}
							<div>
								<Label className="flex items-center space-x-2">
									<Calendar className="w-4 h-4" />
									<span>Member Since</span>
								</Label>
								<p className="text-gray-600 mt-1">
									{new Date(vendor.createdAt).toLocaleDateString('en-US', {
										year: 'numeric',
										month: 'long',
										day: 'numeric',
									})}
								</p>
							</div>
						</CardContent>
					</Card>
				</TabsContent>

				{/* Professional Information Tab */}
				<TabsContent value="professional" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center space-x-2">
								<Briefcase className="w-5 h-5" />
								<span>Professional Details</span>
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div>
									<Label>Profession Type</Label>
									{isEditing ? (
										<select
											value={formData.professionType}
											onChange={(e) =>
												handleInputChange('professionType', e.target.value)
											}
											className="w-full p-2 border border-gray-300 rounded-md mt-1">
											<option value="">Select Profession</option>
											<option value="Interior Designer">
												Interior Designer
											</option>
											<option value="Architect">Architect</option>
											<option value="Contractor">Contractor</option>
											<option value="Furniture Dealer">Furniture Dealer</option>
											<option value="Decorator">Decorator</option>
											<option value="Home Stylist">Home Stylist</option>
											<option value="Space Planner">Space Planner</option>
										</select>
									) : (
										<p className="text-gray-600 mt-1">
											{vendor.professionType || 'Not specified'}
										</p>
									)}
								</div>
								<div>
									<Label>Budget Level</Label>
									{isEditing ? (
										<select
											value={formData.budgetLevel}
											onChange={(e) =>
												handleInputChange('budgetLevel', e.target.value)
											}
											className="w-full p-2 border border-gray-300 rounded-md mt-1">
											<option value="">Select Budget Level</option>
											<option value="Low">Low</option>
											<option value="Medium">Medium</option>
											<option value="High">High</option>
										</select>
									) : (
										<p className="text-gray-600 mt-1">
											{vendor.budgetLevel || 'Not specified'}
										</p>
									)}
								</div>
							</div>

							<div>
								<Label>License Information</Label>
								{isEditing ? (
									<Input
										value={formData.license}
										onChange={(e) =>
											handleInputChange('license', e.target.value)
										}
										placeholder="License Number or Details"
										className="mt-1"
									/>
								) : (
									<p className="text-gray-600 mt-1">
										{vendor.license || 'Not provided'}
									</p>
								)}
							</div>

							<div>
								<Label>Rating & Reviews</Label>
								<div className="flex items-center space-x-4 mt-1">
									<div className="flex items-center space-x-1">
										<Star className="w-5 h-5 text-yellow-400 fill-current" />
										<span className="text-lg font-semibold">
											{vendor.rating || 0}/5
										</span>
									</div>
									<span className="text-gray-600">
										({vendor.reviewCount || 0} reviews)
									</span>
								</div>
							</div>
						</CardContent>
					</Card>
				</TabsContent>

				{/* Business Information Tab */}
				<TabsContent value="business" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center space-x-2">
								<Globe className="w-5 h-5" />
								<span>Business Information</span>
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							{/* Categories */}
							<div>
								<Label>Categories</Label>
								{isEditing ? (
									<Textarea
										value={formData.categories.join(', ')}
										onChange={(e) =>
											handleArrayFieldChange('categories', e.target.value)
										}
										placeholder="Living Room, Bedroom, Kitchen (comma-separated)"
										rows={2}
										className="mt-1"
									/>
								) : (
									<div className="flex flex-wrap gap-2 mt-1">
										{vendor.categories && vendor.categories.length > 0 ? (
											vendor.categories.map((category, index) => (
												<Badge key={index} variant="secondary">
													{category}
												</Badge>
											))
										) : (
											<p className="text-gray-500">No categories added</p>
										)}
									</div>
								)}
							</div>

							{/* Business Highlights */}
							<div>
								<Label>Business Highlights</Label>
								{isEditing ? (
									<Textarea
										value={formData.businessHighlights.join(', ')}
										onChange={(e) =>
											handleArrayFieldChange(
												'businessHighlights',
												e.target.value
											)
										}
										placeholder="10+ years experience, Award-winning designs (comma-separated)"
										rows={2}
										className="mt-1"
									/>
								) : (
									<div className="flex flex-wrap gap-2 mt-1">
										{vendor.businessHighlights &&
										vendor.businessHighlights.length > 0 ? (
											vendor.businessHighlights.map((highlight, index) => (
												<Badge key={index} variant="outline">
													{highlight}
												</Badge>
											))
										) : (
											<p className="text-gray-500">No highlights added</p>
										)}
									</div>
								)}
							</div>

							{/* Languages */}
							<div>
								<Label>Languages Spoken</Label>
								{isEditing ? (
									<Input
										value={formData.languages.join(', ')}
										onChange={(e) =>
											handleArrayFieldChange('languages', e.target.value)
										}
										placeholder="English, Hindi, Tamil (comma-separated)"
										className="mt-1"
									/>
								) : (
									<div className="flex flex-wrap gap-2 mt-1">
										{vendor.languages && vendor.languages.length > 0 ? (
											vendor.languages.map((language, index) => (
												<Badge key={index} variant="secondary">
													{language}
												</Badge>
											))
										) : (
											<p className="text-gray-500">No languages specified</p>
										)}
									</div>
								)}
							</div>
						</CardContent>
					</Card>
				</TabsContent>

				{/* Specializations Tab */}
				<TabsContent value="specializations" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center space-x-2">
								<Star className="w-5 h-5" />
								<span>Specializations</span>
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							{/* Project Types */}
							<div>
								<Label>Project Types</Label>
								{isEditing ? (
									<Input
										value={formData.projectTypes.join(', ')}
										onChange={(e) =>
											handleArrayFieldChange('projectTypes', e.target.value)
										}
										placeholder="Residential, Commercial, Industrial (comma-separated)"
										className="mt-1"
									/>
								) : (
									<div className="flex flex-wrap gap-2 mt-1">
										{vendor.projectTypes && vendor.projectTypes.length > 0 ? (
											vendor.projectTypes.map((type, index) => (
												<Badge key={index} variant="secondary">
													{type}
												</Badge>
											))
										) : (
											<p className="text-gray-500">
												No project types specified
											</p>
										)}
									</div>
								)}
							</div>

							{/* Design Styles */}
							<div>
								<Label>Design Styles</Label>
								{isEditing ? (
									<Input
										value={formData.styles.join(', ')}
										onChange={(e) =>
											handleArrayFieldChange('styles', e.target.value)
										}
										placeholder="Modern, Traditional, Contemporary (comma-separated)"
										className="mt-1"
									/>
								) : (
									<div className="flex flex-wrap gap-2 mt-1">
										{vendor.styles && vendor.styles.length > 0 ? (
											vendor.styles.map((style, index) => (
												<Badge key={index} variant="outline">
													{style}
												</Badge>
											))
										) : (
											<p className="text-gray-500">No styles specified</p>
										)}
									</div>
								)}
							</div>

							{/* Credentials */}
							<div>
								<Label>Professional Credentials</Label>
								{isEditing ? (
									<Input
										value={formData.credentials.join(', ')}
										onChange={(e) =>
											handleArrayFieldChange('credentials', e.target.value)
										}
										placeholder="B.Arch, NCIDQ, IIDA (comma-separated)"
										className="mt-1"
									/>
								) : (
									<div className="flex flex-wrap gap-2 mt-1">
										{vendor.credentials && vendor.credentials.length > 0 ? (
											vendor.credentials.map((credential, index) => (
												<Badge key={index} variant="outline">
													{credential}
												</Badge>
											))
										) : (
											<p className="text-gray-500">No credentials listed</p>
										)}
									</div>
								)}
							</div>
						</CardContent>
					</Card>
				</TabsContent>

				{/* Verification Tab */}
				<TabsContent value="verification" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center space-x-2">
								<Award className="w-5 h-5" />
								<span>Verification Status</span>
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div className="p-4 border rounded-lg">
									<div className="flex items-center space-x-2 mb-2">
										<Shield
											className={`w-5 h-5 ${
												vendor.isVerified ? 'text-green-600' : 'text-gray-400'
											}`}
										/>
										<span className="font-medium">Verification Status</span>
									</div>
									<Badge
										variant={vendor.isVerified ? 'default' : 'secondary'}
										className={
											vendor.isVerified ? 'bg-green-600' : 'bg-gray-400'
										}>
										{vendor.isVerified ? 'Verified' : 'Pending Verification'}
									</Badge>
								</div>

								<div className="p-4 border rounded-lg">
									<div className="flex items-center space-x-2 mb-2">
										<Briefcase className="w-5 h-5 text-blue-600" />
										<span className="font-medium">Account Status</span>
									</div>
									<Badge
										variant={
											vendor.status === 'active' ? 'default' : 'secondary'
										}>
										{vendor.status}
									</Badge>
								</div>
							</div>

							<div>
								<Label>Profile Completion</Label>
								<div className="mt-2">
									<div className="w-full bg-gray-200 rounded-full h-2">
										<div
											className="bg-blue-600 h-2 rounded-full transition-all duration-300"
											style={{
												width: `${calculateProfileCompletion(vendor)}%`,
											}}></div>
									</div>
									<p className="text-sm text-gray-600 mt-1">
										{calculateProfileCompletion(vendor)}% complete
									</p>
								</div>
							</div>

							{vendor.rejectionReason && (
								<div className="p-4 bg-red-50 border border-red-200 rounded-lg">
									<Label className="text-red-800">Rejection Reason</Label>
									<p className="text-red-600 mt-1">{vendor.rejectionReason}</p>
								</div>
							)}
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
};

// ✅ Helper function to calculate profile completion
const calculateProfileCompletion = (vendor) => {
	if (!vendor) return 0;

	const fields = [
		vendor.name,
		vendor.title,
		vendor.email,
		vendor.phone,
		vendor.about,
		vendor.professionType,
		vendor.license,
		vendor.location?.city,
		vendor.location?.state,
		vendor.categories?.length > 0,
		vendor.businessHighlights?.length > 0,
	];

	const completedFields = fields.filter(Boolean).length;
	return Math.round((completedFields / fields.length) * 100);
};

export default VendorDetail;
