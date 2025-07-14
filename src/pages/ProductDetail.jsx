// src/pages/ProductDetail.jsx

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
	AlertCircle,
	ArrowLeft,
	Calendar,
	Edit,
	Eye,
	Globe,
	MapPin,
	Package,
	Star,
	Tag,
	User,
} from 'lucide-react';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';

import { useGetProductByIdQuery } from '../store/api';

const ProductDetail = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	const { isAuthenticated } = useSelector((state) => state.auth);
	const [selectedImage, setSelectedImage] = useState(0);

	const {
		data: productData,
		isLoading: loading,
		error,
	} = useGetProductByIdQuery(id, {
		skip: !id,
	});

	const product = productData?.data?.product;

	// Helper functions
	const formatCurrency = (amount) => {
		if (!amount) return '₹0';
		return new Intl.NumberFormat('en-IN', {
			style: 'currency',
			currency: 'INR',
			minimumFractionDigits: 0,
		}).format(amount);
	};

	const formatDate = (date) => {
		if (!date) return 'N/A';
		return new Date(date).toLocaleDateString('en-IN', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
		});
	};

	const getStatusBadge = (status) => {
		switch (status) {
			case 'active':
				return { variant: 'default', className: 'bg-green-100 text-green-800' };
			case 'inactive':
				return { variant: 'secondary', className: 'bg-red-100 text-red-800' };
			case 'draft':
				return {
					variant: 'outline',
					className: 'bg-yellow-100 text-yellow-800',
				};
			default:
				return { variant: 'outline', className: '' };
		}
	};

	const handleEdit = () => {
		navigate('/vendor/add-product', {
			state: { editMode: true, productData: product },
		});
	};

	// Loading state
	if (loading) {
		return (
			<div className="space-y-6">
				<div className="text-center py-12">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
					<p className="mt-4 text-gray-600">Loading product details...</p>
				</div>
			</div>
		);
	}

	// Error state
	if (error || !product) {
		return (
			<div className="space-y-6">
				<div className="text-center py-12">
					<AlertCircle className="w-12 h-12 mx-auto text-red-500 mb-4" />
					<h2 className="text-xl font-semibold text-red-900 mb-2">
						Product Not Found
					</h2>
					<p className="text-red-700 mb-4">
						{error?.data?.message ||
							'The product you are looking for does not exist.'}
					</p>
					<Button onClick={() => navigate('/vendor/list-products')}>
						<ArrowLeft className="w-4 h-4 mr-2" />
						Back to Products
					</Button>
				</div>
			</div>
		);
	}

	// Prepare images array
	const allImages = [product.imageUrl, ...(product.galleryUrls || [])].filter(
		Boolean
	);

	const statusBadge = getStatusBadge(product.status);

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div className="flex items-center space-x-4">
					<Button
						variant="outline"
						size="sm"
						onClick={() => navigate('/vendor/list-products')}>
						<ArrowLeft className="w-4 h-4 mr-2" />
						Back to Products
					</Button>
					<div>
						<h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
						<p className="text-gray-600 mt-1">Product Details</p>
					</div>
				</div>
				<div className="flex space-x-3">
					<Button variant="outline" onClick={handleEdit}>
						<Edit className="w-4 h-4 mr-2" />
						Edit Product
					</Button>
				</div>
			</div>

			{/* Main Content */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Images Section */}
				<Card className="lg:col-span-2">
					<CardHeader>
						<CardTitle>Product Images</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						{/* Main Image */}
						{allImages.length > 0 ? (
							<div className="w-full h-96 rounded-lg overflow-hidden bg-gray-100">
								<img
									src={allImages[selectedImage]}
									alt={product.name}
									className="w-full h-full object-cover"
									onError={(e) => {
										e.target.style.display = 'none';
									}}
								/>
							</div>
						) : (
							<div className="w-full h-96 rounded-lg bg-gray-100 flex items-center justify-center">
								<Package className="w-16 h-16 text-gray-400" />
							</div>
						)}

						{/* Thumbnail Gallery */}
						{allImages.length > 1 && (
							<div className="grid grid-cols-4 gap-2">
								{allImages.map((image, index) => (
									<button
										key={index}
										onClick={() => setSelectedImage(index)}
										className={`w-full h-20 rounded-md overflow-hidden border-2 ${
											selectedImage === index
												? 'border-blue-500'
												: 'border-gray-200'
										}`}>
										<img
											src={image}
											alt={`${product.name} ${index + 1}`}
											className="w-full h-full object-cover"
										/>
									</button>
								))}
							</div>
						)}
					</CardContent>
				</Card>

				{/* Product Info */}
				<div className="space-y-6">
					{/* Basic Info */}
					<Card>
						<CardHeader>
							<CardTitle>Basic Information</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="flex items-center justify-between">
								<span className="text-sm font-medium text-gray-600">
									Status
								</span>
								<Badge {...statusBadge} className="text-xs">
									{product.status}
								</Badge>
							</div>

							<div className="flex items-center justify-between">
								<span className="text-sm font-medium text-gray-600">
									Category
								</span>
								<span className="text-sm text-gray-900">
									{product.category}
								</span>
							</div>

							{product.priceRange && (
								<div className="flex items-center justify-between">
									<span className="text-sm font-medium text-gray-600">
										Price Range
									</span>
									<span className="text-sm font-medium text-gray-900">
										{formatCurrency(product.priceRange.min)} -{' '}
										{formatCurrency(product.priceRange.max)}
									</span>
								</div>
							)}

							{product.consultationFee > 0 && (
								<div className="flex items-center justify-between">
									<span className="text-sm font-medium text-gray-600">
										Consultation Fee
									</span>
									<span className="text-sm text-gray-900">
										{formatCurrency(product.consultationFee)}
									</span>
								</div>
							)}

							<div className="flex items-center justify-between">
								<span className="text-sm font-medium text-gray-600">Views</span>
								<span className="text-sm text-gray-900 flex items-center">
									<Eye className="w-4 h-4 mr-1" />
									{product.views || 0}
								</span>
							</div>

							{product.rating > 0 && (
								<div className="flex items-center justify-between">
									<span className="text-sm font-medium text-gray-600">
										Rating
									</span>
									<span className="text-sm text-gray-900 flex items-center">
										<Star className="w-4 h-4 mr-1 fill-current text-yellow-500" />
										{product.rating}
									</span>
								</div>
							)}

							<div className="flex items-center justify-between">
								<span className="text-sm font-medium text-gray-600">
									Created
								</span>
								<span className="text-sm text-gray-900 flex items-center">
									<Calendar className="w-4 h-4 mr-1" />
									{formatDate(product.createdAt)}
								</span>
							</div>

							<div className="flex items-center justify-between">
								<span className="text-sm font-medium text-gray-600">
									Customizable
								</span>
								<span className="text-sm text-gray-900">
									{product.customizablePackages ? 'Yes' : 'No'}
								</span>
							</div>
						</CardContent>
					</Card>

					{/* Vendor Info */}
					<Card>
						<CardHeader>
							<CardTitle>Vendor Information</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<div className="flex items-center space-x-3">
								<User className="w-5 h-5 text-gray-400" />
								<div>
									<p className="font-medium text-gray-900">
										{product.vendorName}
									</p>
									<p className="text-sm text-gray-600">Vendor</p>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>

			{/* Description and Details */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* Descriptions */}
				<Card>
					<CardHeader>
						<CardTitle>Description</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div>
							<h4 className="font-medium text-gray-900 mb-2">
								Short Description
							</h4>
							<p className="text-gray-600 text-sm">
								{product.shortDescription || 'No short description provided'}
							</p>
						</div>

						{product.fullDescription && (
							<div>
								<h4 className="font-medium text-gray-900 mb-2">
									Full Description
								</h4>
								<p className="text-gray-600 text-sm whitespace-pre-wrap">
									{product.fullDescription}
								</p>
							</div>
						)}
					</CardContent>
				</Card>

				{/* Features and Tags */}
				<Card>
					<CardHeader>
						<CardTitle>Features & Tags</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						{product.features && product.features.length > 0 && (
							<div>
								<h4 className="font-medium text-gray-900 mb-2">Features</h4>
								<ul className="space-y-1">
									{product.features.map((feature, index) => (
										<li
											key={index}
											className="text-sm text-gray-600 flex items-center">
											<span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
											{feature}
										</li>
									))}
								</ul>
							</div>
						)}

						{product.tags && product.tags.length > 0 && (
							<div>
								<h4 className="font-medium text-gray-900 mb-2">Tags</h4>
								<div className="flex flex-wrap gap-2">
									{product.tags.map((tag, index) => (
										<Badge key={index} variant="outline" className="text-xs">
											<Tag className="w-3 h-3 mr-1" />
											{tag}
										</Badge>
									))}
								</div>
							</div>
						)}

						{product.serviceAvailability && (
							<div>
								<h4 className="font-medium text-gray-900 mb-2">
									Service Availability
								</h4>
								<p className="text-sm text-gray-600">
									{product.serviceAvailability}
								</p>
							</div>
						)}
					</CardContent>
				</Card>
			</div>

			{/* Additional Information */}
			{(product.materialsUsed?.length > 0 ||
				product.dimensions ||
				product.exclusions?.length > 0) && (
				<Card>
					<CardHeader>
						<CardTitle>Additional Information</CardTitle>
					</CardHeader>
					<CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
						{product.materialsUsed && product.materialsUsed.length > 0 && (
							<div>
								<h4 className="font-medium text-gray-900 mb-2">
									Materials Used
								</h4>
								<ul className="space-y-1">
									{product.materialsUsed.map((material, index) => (
										<li key={index} className="text-sm text-gray-600">
											• {material}
										</li>
									))}
								</ul>
							</div>
						)}

						{product.dimensions && (
							<div>
								<h4 className="font-medium text-gray-900 mb-2">Dimensions</h4>
								<p className="text-sm text-gray-600">
									{product.dimensions.unit === 'cm'
										? 'Centimeters'
										: product.dimensions.unit === 'ft'
										? 'Feet'
										: product.dimensions.unit || 'Not specified'}
								</p>
							</div>
						)}

						{product.exclusions && product.exclusions.length > 0 && (
							<div>
								<h4 className="font-medium text-gray-900 mb-2">Exclusions</h4>
								<ul className="space-y-1">
									{product.exclusions.map((exclusion, index) => (
										<li key={index} className="text-sm text-red-600">
											✗ {exclusion}
										</li>
									))}
								</ul>
							</div>
						)}
					</CardContent>
				</Card>
			)}
		</div>
	);
};

export default ProductDetail;
