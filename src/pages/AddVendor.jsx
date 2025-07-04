import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
	Building,
	Calendar,
	Globe,
	Mail,
	MapPin,
	Phone,
	Plus,
	Upload,
} from 'lucide-react';
import React, { useState } from 'react';

const AddVendor = () => {
	const [vendorData, setVendorData] = useState({
		// Basic Information
		name: '',
		description: '',
		email: '',
		phone: '',
		website: '',

		// Address Information
		address: '',
		city: '',
		state: '',
		country: 'India',
		zipCode: '',

		// Business Information
		establishedYear: '',
		businessType: '',
		specializations: [],
		serviceAreas: [],

		// Additional Information
		logo: null,
		portfolio: [],
		certifications: [],
		workingHours: {
			monday: { open: '09:00', close: '18:00', closed: false },
			tuesday: { open: '09:00', close: '18:00', closed: false },
			wednesday: { open: '09:00', close: '18:00', closed: false },
			thursday: { open: '09:00', close: '18:00', closed: false },
			friday: { open: '09:00', close: '18:00', closed: false },
			saturday: { open: '10:00', close: '16:00', closed: false },
			sunday: { open: '10:00', close: '16:00', closed: true },
		},

		// Status
		isActive: true,
		isVerified: false,
	});

	// Business Types
	const businessTypes = [
		'Interior Design Studio',
		'Architecture Firm',
		'Furniture Retailer',
		'Contractor',
		'Home Decor Store',
		'Lighting Specialist',
		'Kitchen & Bath Designer',
		'Custom Furniture Maker',
		'Space Planning Consultant',
	];

	// Specializations
	const specializationOptions = [
		'Residential Interior Design',
		'Commercial Interior Design',
		'Kitchen Design',
		'Bathroom Design',
		'Furniture Design',
		'Lighting Design',
		'Space Planning',
		'Color Consultation',
		'Home Staging',
		'Project Management',
		'3D Rendering',
		'Sustainable Design',
	];

	// Indian States
	const indianStates = [
		'Andhra Pradesh',
		'Arunachal Pradesh',
		'Assam',
		'Bihar',
		'Chhattisgarh',
		'Goa',
		'Gujarat',
		'Haryana',
		'Himachal Pradesh',
		'Jharkhand',
		'Karnataka',
		'Kerala',
		'Madhya Pradesh',
		'Maharashtra',
		'Manipur',
		'Meghalaya',
		'Mizoram',
		'Nagaland',
		'Odisha',
		'Punjab',
		'Rajasthan',
		'Sikkim',
		'Tamil Nadu',
		'Telangana',
		'Tripura',
		'Uttar Pradesh',
		'Uttarakhand',
		'West Bengal',
		'Delhi',
		'Jammu and Kashmir',
		'Ladakh',
		'Puducherry',
		'Chandigarh',
		'Dadra and Nagar Haveli and Daman and Diu',
		'Lakshadweep',
	];

	const handleSpecializationToggle = (specialization) => {
		if (vendorData.specializations.includes(specialization)) {
			setVendorData({
				...vendorData,
				specializations: vendorData.specializations.filter(
					(s) => s !== specialization
				),
			});
		} else {
			setVendorData({
				...vendorData,
				specializations: [...vendorData.specializations, specialization],
			});
		}
	};

	const handleLogoUpload = (e) => {
		const file = e.target.files[0];
		if (file) {
			setVendorData({ ...vendorData, logo: file });
		}
	};

	const handlePortfolioUpload = (e) => {
		const files = Array.from(e.target.files);
		setVendorData({
			...vendorData,
			portfolio: [...vendorData.portfolio, ...files],
		});
	};

	const handleSubmit = (e) => {
		e.preventDefault();
		console.log('Adding new vendor:', vendorData);

		// Reset form
		setVendorData({
			name: '',
			description: '',
			email: '',
			phone: '',
			website: '',
			address: '',
			city: '',
			state: '',
			country: 'India',
			zipCode: '',
			establishedYear: '',
			businessType: '',
			specializations: [],
			serviceAreas: [],
			logo: null,
			portfolio: [],
			certifications: [],
			workingHours: {
				monday: { open: '09:00', close: '18:00', closed: false },
				tuesday: { open: '09:00', close: '18:00', closed: false },
				wednesday: { open: '09:00', close: '18:00', closed: false },
				thursday: { open: '09:00', close: '18:00', closed: false },
				friday: { open: '09:00', close: '18:00', closed: false },
				saturday: { open: '10:00', close: '16:00', closed: false },
				sunday: { open: '10:00', close: '16:00', closed: true },
			},
			isActive: true,
			isVerified: false,
		});
	};

	return (
		<div className="space-y-6">
			{/* Breadcrumb */}
			<div className="flex items-center space-x-2 text-sm text-gray-600">
				<span>Admin</span>
				<span>/</span>
				<span className="text-gray-900 font-medium">Add Vendor</span>
			</div>

			{/* Page Header */}
			<div>
				<h1 className="text-2xl font-bold text-gray-900">Add New Vendor</h1>
				<p className="text-gray-600 mt-1">
					Create a new vendor profile for interior design services.
				</p>
			</div>

			<form onSubmit={handleSubmit} className="space-y-6">
				{/* Basic Information */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center space-x-2">
							<Building className="w-5 h-5" />
							<span>Basic Information</span>
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="name">Business Name *</Label>
								<Input
									id="name"
									placeholder="Enter business name"
									value={vendorData.name}
									onChange={(e) =>
										setVendorData({ ...vendorData, name: e.target.value })
									}
									required
								/>
							</div>

							<div className="space-y-2">
								<Label htmlFor="businessType">Business Type *</Label>
								<Select
									value={vendorData.businessType}
									onValueChange={(value) =>
										setVendorData({ ...vendorData, businessType: value })
									}>
									<SelectTrigger>
										<SelectValue placeholder="Select business type" />
									</SelectTrigger>
									<SelectContent>
										{businessTypes.map((type) => (
											<SelectItem key={type} value={type}>
												{type}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="description">Business Description *</Label>
							<Textarea
								id="description"
								placeholder="Describe your business, services, and expertise..."
								rows={4}
								value={vendorData.description}
								onChange={(e) =>
									setVendorData({ ...vendorData, description: e.target.value })
								}
								required
							/>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="establishedYear">Established Year</Label>
								<Input
									id="establishedYear"
									type="number"
									placeholder="e.g., 2015"
									min="1900"
									max={new Date().getFullYear()}
									value={vendorData.establishedYear}
									onChange={(e) =>
										setVendorData({
											...vendorData,
											establishedYear: e.target.value,
										})
									}
								/>
							</div>

							<div className="space-y-2">
								<Label htmlFor="website">Website</Label>
								<Input
									id="website"
									type="url"
									placeholder="https://yourwebsite.com"
									value={vendorData.website}
									onChange={(e) =>
										setVendorData({ ...vendorData, website: e.target.value })
									}
								/>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Contact Information */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center space-x-2">
							<Phone className="w-5 h-5" />
							<span>Contact Information</span>
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="email">Email Address *</Label>
								<Input
									id="email"
									type="email"
									placeholder="contact@business.com"
									value={vendorData.email}
									onChange={(e) =>
										setVendorData({ ...vendorData, email: e.target.value })
									}
									required
								/>
							</div>

							<div className="space-y-2">
								<Label htmlFor="phone">Phone Number *</Label>
								<Input
									id="phone"
									type="tel"
									placeholder="+91 98765 43210"
									value={vendorData.phone}
									onChange={(e) =>
										setVendorData({ ...vendorData, phone: e.target.value })
									}
									required
								/>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Address Information */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center space-x-2">
							<MapPin className="w-5 h-5" />
							<span>Address Information</span>
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="address">Street Address *</Label>
							<Input
								id="address"
								placeholder="Enter full address"
								value={vendorData.address}
								onChange={(e) =>
									setVendorData({ ...vendorData, address: e.target.value })
								}
								required
							/>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
							<div className="space-y-2">
								<Label htmlFor="city">City *</Label>
								<Input
									id="city"
									placeholder="Enter city"
									value={vendorData.city}
									onChange={(e) =>
										setVendorData({ ...vendorData, city: e.target.value })
									}
									required
								/>
							</div>

							<div className="space-y-2">
								<Label htmlFor="state">State *</Label>
								<Select
									value={vendorData.state}
									onValueChange={(value) =>
										setVendorData({ ...vendorData, state: value })
									}>
									<SelectTrigger>
										<SelectValue placeholder="Select state" />
									</SelectTrigger>
									<SelectContent>
										{indianStates.map((state) => (
											<SelectItem key={state} value={state}>
												{state}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							<div className="space-y-2">
								<Label htmlFor="zipCode">ZIP Code</Label>
								<Input
									id="zipCode"
									placeholder="Enter ZIP code"
									value={vendorData.zipCode}
									onChange={(e) =>
										setVendorData({ ...vendorData, zipCode: e.target.value })
									}
								/>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Specializations */}
				<Card>
					<CardHeader>
						<CardTitle>Specializations</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
							{specializationOptions.map((specialization) => (
								<div
									key={specialization}
									className="flex items-center space-x-2">
									<Checkbox
										id={specialization}
										checked={vendorData.specializations.includes(
											specialization
										)}
										onCheckedChange={() =>
											handleSpecializationToggle(specialization)
										}
									/>
									<Label htmlFor={specialization} className="text-sm">
										{specialization}
									</Label>
								</div>
							))}
						</div>
					</CardContent>
				</Card>

				{/* Logo & Portfolio */}
				<Card>
					<CardHeader>
						<CardTitle>Media & Portfolio</CardTitle>
					</CardHeader>
					<CardContent className="space-y-6">
						<div className="space-y-2">
							<Label htmlFor="logo">Business Logo</Label>
							<div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
								<Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
								<p className="text-gray-600">Upload your business logo</p>
								<p className="text-sm text-gray-500 mt-1">PNG, JPG up to 5MB</p>
								<input
									type="file"
									accept="image/*"
									onChange={handleLogoUpload}
									className="hidden"
									id="logoUpload"
								/>
								<Button
									type="button"
									variant="outline"
									className="mt-4"
									onClick={() => document.getElementById('logoUpload').click()}>
									Choose Logo
								</Button>
								{vendorData.logo && (
									<p className="text-sm text-green-600 mt-2">
										Selected: {vendorData.logo.name}
									</p>
								)}
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="portfolio">Portfolio Images</Label>
							<div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
								<Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
								<p className="text-gray-600">Upload portfolio images</p>
								<p className="text-sm text-gray-500 mt-1">
									PNG, JPG up to 10MB each (max 20 images)
								</p>
								<input
									type="file"
									accept="image/*"
									multiple
									onChange={handlePortfolioUpload}
									className="hidden"
									id="portfolioUpload"
								/>
								<Button
									type="button"
									variant="outline"
									className="mt-4"
									onClick={() =>
										document.getElementById('portfolioUpload').click()
									}>
									Choose Images
								</Button>
								{vendorData.portfolio.length > 0 && (
									<p className="text-sm text-green-600 mt-2">
										Selected: {vendorData.portfolio.length} image(s)
									</p>
								)}
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Submit Buttons */}
				<div className="flex space-x-4">
					<Button type="submit" className="flex-1">
						<Plus className="w-4 h-4 mr-2" />
						Add Vendor
					</Button>
					<Button type="button" variant="outline" className="flex-1">
						Save as Draft
					</Button>
				</div>
			</form>
		</div>
	);
};

export default AddVendor;
