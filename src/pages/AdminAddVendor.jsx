import { Badge } from '@/components/ui/badge';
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
	AlertCircle,
	CheckCircle,
	Eye,
	EyeOff,
	Image as ImageIcon,
	RefreshCw,
	X,
} from 'lucide-react';
import React, { useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import {
	useAdminCreateVendorMutation,
	useGetAllCategoriesQuery,
} from '../store/api';

const AdminAddVendor = () => {
	const { isAuthenticated, admin } = useSelector((state) => state.auth);
	const [createVendor, { isLoading }] = useAdminCreateVendorMutation();

	// ✅ Use existing hook and filter for platform categories
	const { data: categoriesRes, isLoading: categoriesLoading } =
		useGetAllCategoriesQuery();

	// File upload refs
	const profileImageRef = useRef(null);
	const coverImageRef = useRef(null);

	const [notification, setNotification] = useState(null);
	const [showPassword, setShowPassword] = useState(false);

	// ✅ ENHANCED: Form state with password field
	const [formData, setFormData] = useState({
		title: '',
		name: '',
		email: '',
		password: '', // ✅ ADDED: Password field
		phone: '',
		professionType: '',
		license: '',
		about: '',
		city: '',
		pincode: '',
		budgetLevel: '',
		languages: [],
		categories: [],
	});

	// Image upload states
	const [imageFiles, setImageFiles] = useState({
		profileImage: null,
		coverImage: null,
	});

	const [imagePreviews, setImagePreviews] = useState({
		profileImage: null,
		coverImage: null,
	});

	const [dragStates, setDragStates] = useState({
		profileImage: false,
		coverImage: false,
	});

	// ✅ Filter platform categories from all categories
	const platformCategories = useMemo(() => {
		if (!categoriesRes?.data) return [];

		const allCategories = Array.isArray(categoriesRes.data)
			? categoriesRes.data
			: categoriesRes.data.categories || [];

		return allCategories.filter(
			(category) => category.categoryType === 'platform'
		);
	}, [categoriesRes]);

	// Language options
	const languageOptions = [
		'English',
		'Hindi',
		'Tamil',
		'Telugu',
		'Kannada',
		'Malayalam',
		'Marathi',
		'Bengali',
		'Gujarati',
		'Punjabi',
		'Urdu',
		'Sanskrit',
	];

	const professionOptions = [
		'Interior Designer',
		'Architect',
		'Contractor',
		'Furniture Dealer',
		'Decorator',
	];

	const budgetOptions = ['Low', 'Medium', 'High', 'Premium'];

	// Notification helper
	const addNotification = (notif) => {
		setNotification(notif);
		setTimeout(() => setNotification(null), notif.duration || 5000);
	};

	// Handle input changes
	const handleInputChange = (field, value) => {
		setFormData((prev) => ({
			...prev,
			[field]: value,
		}));
	};

	// Handle language selection
	const handleLanguageChange = (language) => {
		setFormData((prev) => ({
			...prev,
			languages: prev.languages.includes(language)
				? prev.languages.filter((l) => l !== language)
				: [...prev.languages, language],
		}));
	};

	// Handle category selection
	const handleCategoryChange = (categoryTitle) => {
		setFormData((prev) => ({
			...prev,
			categories: prev.categories.includes(categoryTitle)
				? prev.categories.filter((c) => c !== categoryTitle)
				: [...prev.categories, categoryTitle],
		}));
	};

	// ✅ ENHANCED: Password validation helper
	const validatePassword = (password) => {
		const errors = [];
		if (password.length < 6) {
			errors.push('Password must be at least 6 characters long');
		}
		if (!/(?=.*[a-z])/.test(password)) {
			errors.push('Password must contain at least one lowercase letter');
		}
		if (!/(?=.*[A-Z])/.test(password)) {
			errors.push('Password must contain at least one uppercase letter');
		}
		if (!/(?=.*\d)/.test(password)) {
			errors.push('Password must contain at least one number');
		}
		return errors;
	};

	// Image upload handlers
	const handleImageUpload = (imageType, file) => {
		if (file && file.type.startsWith('image/')) {
			setImageFiles((prev) => ({
				...prev,
				[imageType]: file,
			}));

			const reader = new FileReader();
			reader.onload = (e) => {
				setImagePreviews((prev) => ({
					...prev,
					[imageType]: e.target.result,
				}));
			};
			reader.readAsDataURL(file);
		} else {
			addNotification({
				type: 'error',
				message: 'Please select a valid image file',
				duration: 3000,
			});
		}
	};

	// Drag and drop handlers
	const handleDragOver = (e, imageType) => {
		e.preventDefault();
		setDragStates((prev) => ({
			...prev,
			[imageType]: true,
		}));
	};

	const handleDragLeave = (e, imageType) => {
		e.preventDefault();
		setDragStates((prev) => ({
			...prev,
			[imageType]: false,
		}));
	};

	const handleDrop = (e, imageType) => {
		e.preventDefault();
		setDragStates((prev) => ({
			...prev,
			[imageType]: false,
		}));

		const files = e.dataTransfer.files;
		if (files.length > 0) {
			handleImageUpload(imageType, files[0]);
		}
	};

	// Remove image
	const removeImage = (imageType) => {
		setImageFiles((prev) => ({
			...prev,
			[imageType]: null,
		}));
		setImagePreviews((prev) => ({
			...prev,
			[imageType]: null,
		}));
	};

	// Image upload component
	const ImageUploadArea = ({ imageType, label, preview, file, dragState }) => (
		<div className="space-y-2">
			<Label>{label}</Label>
			<div
				className={`relative border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
					dragState
						? 'border-blue-500 bg-blue-50'
						: 'border-gray-300 hover:border-gray-400'
				}`}
				onDragOver={(e) => handleDragOver(e, imageType)}
				onDragLeave={(e) => handleDragLeave(e, imageType)}
				onDrop={(e) => handleDrop(e, imageType)}
				onClick={() => {
					if (imageType === 'profileImage') {
						profileImageRef.current?.click();
					} else {
						coverImageRef.current?.click();
					}
				}}>
				{preview ? (
					<div className="relative">
						<img
							src={preview}
							alt={`${label} preview`}
							className="max-w-full max-h-48 mx-auto rounded-lg object-cover"
						/>
						<Button
							type="button"
							variant="destructive"
							size="sm"
							className="absolute top-2 right-2"
							onClick={(e) => {
								e.stopPropagation();
								removeImage(imageType);
							}}>
							<X className="h-4 w-4" />
						</Button>
					</div>
				) : (
					<div className="space-y-2">
						<div className="flex justify-center">
							<ImageIcon className="h-12 w-12 text-gray-400" />
						</div>
						<div className="text-gray-600">
							<p className="font-medium">
								{dragState
									? 'Drop image here'
									: 'Click to upload or drag & drop'}
							</p>
							<p className="text-sm text-gray-500">PNG, JPG, GIF up to 5MB</p>
						</div>
					</div>
				)}
			</div>
			<input
				ref={imageType === 'profileImage' ? profileImageRef : coverImageRef}
				type="file"
				accept="image/*"
				onChange={(e) => {
					if (e.target.files[0]) {
						handleImageUpload(imageType, e.target.files[0]);
					}
				}}
				className="hidden"
			/>
		</div>
	);

	// ✅ ENHANCED: Handle form submission with password validation
	const handleSubmit = async (e) => {
		e.preventDefault();

		// ✅ ENHANCED: Validate required fields including password
		if (!formData.name || !formData.email || !formData.password) {
			addNotification({
				type: 'error',
				message: 'Name, email, and password are required',
				duration: 3000,
			});
			return;
		}

		// ✅ ENHANCED: Validate password strength
		const passwordErrors = validatePassword(formData.password);
		if (passwordErrors.length > 0) {
			addNotification({
				type: 'error',
				message: passwordErrors.join('. '),
				duration: 5000,
			});
			return;
		}

		if (formData.categories.length === 0) {
			addNotification({
				type: 'error',
				message: 'Please select at least one category',
				duration: 3000,
			});
			return;
		}

		try {
			// Create FormData for file upload
			const formDataToSend = new FormData();

			// ✅ ENHANCED: Add all required fields including password
			formDataToSend.append('name', formData.name);
			formDataToSend.append('title', formData.title || 'Professional');
			formDataToSend.append('email', formData.email);
			formDataToSend.append('password', formData.password); // ✅ ADDED: Password field
			formDataToSend.append('phone', formData.phone || '');
			formDataToSend.append(
				'professionType',
				formData.professionType || 'Interior Designer'
			);
			formDataToSend.append('license', formData.license || 'N/A');
			formDataToSend.append(
				'about',
				formData.about || 'Professional service provider'
			);
			formDataToSend.append('budgetLevel', formData.budgetLevel || 'Medium');

			// Add location
			formDataToSend.append('city', formData.city || '');
			formDataToSend.append('pincode', formData.pincode || '');

			// Add languages array
			formData.languages.forEach((lang, index) => {
				formDataToSend.append(`languages[${index}]`, lang);
			});

			// Add selected platform categories
			formData.categories.forEach((category, index) => {
				formDataToSend.append(`categories[${index}]`, category);
			});

			// Add other required arrays with defaults
			formDataToSend.append('credentials[0]', 'Professional Certification');
			formDataToSend.append('projectTypes[0]', 'Residential');
			formDataToSend.append('styles[0]', 'Modern');
			formDataToSend.append('businessHighlights[0]', 'Quality Service');

			// Add image files
			if (imageFiles.profileImage) {
				formDataToSend.append('profileImage', imageFiles.profileImage);
			}
			if (imageFiles.coverImage) {
				formDataToSend.append('coverImage', imageFiles.coverImage);
			}

			console.log('Sending vendor data with files and password...');

			const result = await createVendor(formDataToSend).unwrap();

			addNotification({
				type: 'success',
				message: 'Vendor created successfully with login credentials!',
				duration: 5000,
			});

			// ✅ ENHANCED: Reset form including password
			setFormData({
				title: '',
				name: '',
				email: '',
				password: '', // ✅ ADDED: Reset password
				phone: '',
				professionType: '',
				license: '',
				about: '',
				city: '',
				pincode: '',
				budgetLevel: '',
				languages: [],
				categories: [],
			});
			setImageFiles({ profileImage: null, coverImage: null });
			setImagePreviews({ profileImage: null, coverImage: null });
		} catch (error) {
			console.error('Create vendor error:', error);
			addNotification({
				type: 'error',
				message: error.data?.message || 'Failed to create vendor',
				duration: 5000,
			});
		}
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

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex justify-between items-center">
				<div>
					<h1 className="text-3xl font-bold">Add New Vendor</h1>
					<p className="text-gray-600">
						Create a new vendor profile with login credentials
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

			{/* Form */}
			<Card>
				<CardHeader>
					<CardTitle>Vendor Information</CardTitle>
				</CardHeader>
				<CardContent>
					<form onSubmit={handleSubmit} className="space-y-6">
						{/* Basic Information */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<Label htmlFor="name">
									Name <span className="text-red-500">*</span>
								</Label>
								<Input
									id="name"
									value={formData.name}
									onChange={(e) => handleInputChange('name', e.target.value)}
									placeholder="Enter vendor name"
									required
								/>
							</div>
							<div>
								<Label htmlFor="title">Professional Title</Label>
								<Input
									id="title"
									value={formData.title}
									onChange={(e) => handleInputChange('title', e.target.value)}
									placeholder="e.g., Interior Design Professional"
								/>
							</div>
						</div>

						{/* ✅ ENHANCED: Email and Password fields */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<Label htmlFor="email">
									Email <span className="text-red-500">*</span>
								</Label>
								<Input
									id="email"
									type="email"
									value={formData.email}
									onChange={(e) => handleInputChange('email', e.target.value)}
									placeholder="Enter email address"
									required
								/>
							</div>
							<div>
								<Label htmlFor="password">
									Password <span className="text-red-500">*</span>
								</Label>
								<div className="relative">
									<Input
										id="password"
										type={showPassword ? 'text' : 'password'}
										value={formData.password}
										onChange={(e) =>
											handleInputChange('password', e.target.value)
										}
										placeholder="Enter secure password (min 6 chars)"
										required
										minLength={6}
									/>
									<Button
										type="button"
										variant="ghost"
										size="sm"
										className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
										onClick={() => setShowPassword(!showPassword)}>
										{showPassword ? (
											<EyeOff className="h-4 w-4 text-gray-400" />
										) : (
											<Eye className="h-4 w-4 text-gray-400" />
										)}
									</Button>
								</div>
								<p className="text-xs text-gray-500 mt-1">
									Must contain: uppercase, lowercase, number, min 6 characters
								</p>
							</div>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<Label htmlFor="phone">Phone</Label>
								<Input
									id="phone"
									value={formData.phone}
									onChange={(e) => handleInputChange('phone', e.target.value)}
									placeholder="Enter phone number"
								/>
							</div>
							<div>
								<Label htmlFor="professionType">Profession Type</Label>
								<Select
									value={formData.professionType}
									onValueChange={(value) =>
										handleInputChange('professionType', value)
									}>
									<SelectTrigger>
										<SelectValue placeholder="Select profession type" />
									</SelectTrigger>
									<SelectContent>
										{professionOptions.map((option) => (
											<SelectItem key={option} value={option}>
												{option}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						{/* Professional Details */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<Label htmlFor="budgetLevel">Budget Level</Label>
								<Select
									value={formData.budgetLevel}
									onValueChange={(value) =>
										handleInputChange('budgetLevel', value)
									}>
									<SelectTrigger>
										<SelectValue placeholder="Select budget level" />
									</SelectTrigger>
									<SelectContent>
										{budgetOptions.map((option) => (
											<SelectItem key={option} value={option}>
												{option}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="license">License</Label>
								<Input
									id="license"
									value={formData.license}
									onChange={(e) => handleInputChange('license', e.target.value)}
									placeholder="Enter license number"
								/>
							</div>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<Label htmlFor="city">City</Label>
								<Input
									id="city"
									value={formData.city}
									onChange={(e) => handleInputChange('city', e.target.value)}
									placeholder="Enter city"
								/>
							</div>
							<div>
								<Label htmlFor="pincode">Pincode</Label>
								<Input
									id="pincode"
									value={formData.pincode}
									onChange={(e) => handleInputChange('pincode', e.target.value)}
									placeholder="Enter pincode"
								/>
							</div>
						</div>

						{/* About */}
						<div>
							<Label htmlFor="about">About</Label>
							<Textarea
								id="about"
								value={formData.about}
								onChange={(e) => handleInputChange('about', e.target.value)}
								placeholder="Tell us about the vendor..."
								rows={4}
							/>
						</div>

						{/* Platform Categories Selection */}
						<div>
							<Label>
								Platform Categories <span className="text-red-500">*</span>
							</Label>
							<p className="text-sm text-gray-600 mb-3">
								Select from available platform categories (
								{platformCategories.length} total)
							</p>

							{categoriesLoading ? (
								<div className="flex items-center justify-center p-4">
									<RefreshCw className="h-5 w-5 animate-spin mr-2" />
									Loading categories...
								</div>
							) : platformCategories.length === 0 ? (
								<div className="text-center p-4 text-gray-500">
									No platform categories available
								</div>
							) : (
								<div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-48 overflow-y-auto border rounded-lg p-3">
									{platformCategories.map((category) => (
										<div
											key={category._id || category.id}
											className="flex items-center space-x-2">
											<Checkbox
												id={category._id || category.id}
												checked={formData.categories.includes(category.title)}
												onCheckedChange={() =>
													handleCategoryChange(category.title)
												}
											/>
											<Label
												htmlFor={category._id || category.id}
												className="text-sm cursor-pointer">
												{category.title}
											</Label>
										</div>
									))}
								</div>
							)}

							{/* Selected Categories Display */}
							{formData.categories.length > 0 && (
								<div className="flex flex-wrap gap-2 mt-3">
									{formData.categories.map((category, index) => (
										<Badge
											key={index}
											variant="secondary"
											className="px-3 py-1">
											{category}
											<button
												type="button"
												onClick={() => handleCategoryChange(category)}
												className="ml-2 text-red-500 hover:text-red-700">
												×
											</button>
										</Badge>
									))}
								</div>
							)}
						</div>

						{/* Languages */}
						<div>
							<Label>Languages</Label>
							<Select onValueChange={handleLanguageChange}>
								<SelectTrigger>
									<SelectValue placeholder="Select languages" />
								</SelectTrigger>
								<SelectContent>
									{languageOptions.map((language) => (
										<SelectItem key={language} value={language}>
											{language}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
							<div className="flex flex-wrap gap-2 mt-2">
								{formData.languages.map((language, index) => (
									<Badge key={index} variant="secondary" className="px-3 py-1">
										{language}
										<button
											type="button"
											onClick={() => handleLanguageChange(language)}
											className="ml-2 text-red-500 hover:text-red-700">
											×
										</button>
									</Badge>
								))}
							</div>
						</div>

						{/* Image Upload Areas */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
							<ImageUploadArea
								imageType="profileImage"
								label="Profile Image"
								preview={imagePreviews.profileImage}
								file={imageFiles.profileImage}
								dragState={dragStates.profileImage}
							/>
							<ImageUploadArea
								imageType="coverImage"
								label="Cover Image"
								preview={imagePreviews.coverImage}
								file={imageFiles.coverImage}
								dragState={dragStates.coverImage}
							/>
						</div>

						{/* ✅ ENHANCED: Login Credentials Info Box */}
						<Card className="bg-blue-50 border-blue-200">
							<CardContent className="pt-6">
								<div className="flex items-start space-x-3">
									<div className="flex-shrink-0">
										<CheckCircle className="h-5 w-5 text-blue-600 mt-0.5" />
									</div>
								</div>
							</CardContent>
						</Card>

						{/* Submit Button */}
						<div className="flex justify-end space-x-4">
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setFormData({
										title: '',
										name: '',
										email: '',
										password: '', // ✅ ADDED: Reset password
										phone: '',
										professionType: '',
										license: '',
										about: '',
										city: '',
										pincode: '',
										budgetLevel: '',
										languages: [],
										categories: [],
									});
									setImageFiles({ profileImage: null, coverImage: null });
									setImagePreviews({ profileImage: null, coverImage: null });
								}}>
								Reset Form
							</Button>
							<Button type="submit" disabled={isLoading}>
								{isLoading ? (
									<>
										<RefreshCw className="h-4 w-4 mr-2 animate-spin" />
										Creating Vendor...
									</>
								) : (
									'Create Vendor with Login'
								)}
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>
		</div>
	);
};

export default AdminAddVendor;
