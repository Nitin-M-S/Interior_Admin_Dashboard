import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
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
	CheckCircle,
	MapPin,
	Package,
	Palette,
	Plus,
	Ruler,
	Search,
	Star,
	Upload,
} from 'lucide-react';
import React, { useState } from 'react';
import { useVendor } from '../context/VendorContext';

const AddProduct = () => {
	const { vendors, addProductToVendor, loading, error } = useVendor();
	const [searchVendor, setSearchVendor] = useState('');
	const [selectedVendor, setSelectedVendor] = useState(null);
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [showSuccess, setShowSuccess] = useState(false);
	const [submitting, setSubmitting] = useState(false);
	const [productData, setProductData] = useState({
		title: '',
		description: '',
		category: '',
		style: '',
		priceRange: '',
		dimensions: '',
		features: [],
		images: [],
		rating: 0,
		isActive: true,
	});

	const designStyles = [
		'Modern',
		'Contemporary',
		'Traditional',
		'Minimalist',
		'Industrial',
		'Scandinavian',
		'Bohemian',
		'Mid-Century',
		'Farmhouse',
		'Luxury',
		'Transitional',
		'Eclectic',
		'Art Deco',
		'Colonial',
		'Mediterranean',
	];

	const categories = [
		'Kitchen',
		'Living Room',
		'Bedroom',
		'Bathroom',
		'Dining Room',
		'Home Office',
		'Kids Room',
		'Wardrobe',
		'Balcony',
		'Entryway',
	];

	const featureOptions = [
		'Custom cabinetry',
		'Marble countertops',
		'Smart appliances',
		'Island with seating',
		'Walk-in closet',
		'En-suite bathroom',
		'Built-in storage',
		'Natural lighting',
		'Hardwood flooring',
		'Designer fixtures',
		'Energy efficient',
		'Space saving',
		'Eco-friendly materials',
		'Smart home integration',
		'Premium finishes',
	];

	const filteredVendors = vendors.filter(
		(vendor) =>
			vendor.name?.toLowerCase().includes(searchVendor.toLowerCase()) ||
			vendor.location?.toLowerCase().includes(searchVendor.toLowerCase()) ||
			vendor.description?.toLowerCase().includes(searchVendor.toLowerCase())
	);

	const handleAddProduct = (vendor) => {
		setSelectedVendor(vendor);
		setIsDialogOpen(true);
	};

	const handleSubmitProduct = async () => {
		if (!productData.title.trim()) {
			alert('Please enter a product title');
			return;
		}

		try {
			setSubmitting(true);
			await addProductToVendor(selectedVendor.id, productData);

			// Show success message
			setShowSuccess(true);
			setTimeout(() => setShowSuccess(false), 3000);

			// Reset form
			setProductData({
				title: '',
				description: '',
				category: '',
				style: '',
				priceRange: '',
				dimensions: '',
				features: [],
				images: [],
				rating: 0,
				isActive: true,
			});
			setIsDialogOpen(false);
		} catch (error) {
			console.error('Failed to add product:', error);
			alert('Failed to add product. Please try again.');
		} finally {
			setSubmitting(false);
		}
	};

	const handleFeatureToggle = (feature) => {
		if (productData.features.includes(feature)) {
			setProductData({
				...productData,
				features: productData.features.filter((f) => f !== feature),
			});
		} else {
			setProductData({
				...productData,
				features: [...productData.features, feature],
			});
		}
	};

	const handleImageUpload = (e) => {
		const files = Array.from(e.target.files);
		setProductData({
			...productData,
			images: [...productData.images, ...files],
		});
	};

	if (loading) {
		return (
			<div className="space-y-6">
				<div className="text-center py-8">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
					<p className="mt-4 text-gray-600">Loading vendors...</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="space-y-6">
				<div className="text-center py-8">
					<p className="text-red-600">Error loading vendors: {error}</p>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			{/* Success Message */}
			{showSuccess && (
				<div className="fixed top-4 right-4 bg-green-100 border border-green-400 text-green-700 px-6 py-4 rounded-lg shadow-lg z-50 flex items-center">
					<CheckCircle className="w-5 h-5 mr-2" />
					Product added successfully!
				</div>
			)}

			{/* Page Header */}
			<div>
				<h1 className="text-2xl font-bold text-gray-900">Add Product</h1>
				<p className="text-gray-600 mt-1">
					Select a vendor and add a new interior design product to their
					portfolio.
				</p>
			</div>

			{/* Search */}
			<div className="relative">
				<Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
				<Input
					type="text"
					placeholder="Search vendors by name, location, or description..."
					className="pl-10"
					value={searchVendor}
					onChange={(e) => setSearchVendor(e.target.value)}
				/>
			</div>

			{/* Vendors Grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{filteredVendors.length === 0 ? (
					<div className="col-span-full text-center py-12">
						<div className="text-gray-500">
							<Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
							<h3 className="text-lg font-medium mb-2">No vendors found</h3>
							<p>No vendors found matching your search.</p>
						</div>
					</div>
				) : (
					filteredVendors.map((vendor) => (
						<Card key={vendor.id} className="hover:shadow-lg transition-shadow">
							<CardHeader className="pb-3">
								<div className="flex items-start justify-between">
									<div className="flex items-center space-x-3">
										<Avatar className="h-12 w-12">
											<img
												src={
													vendor.profileImageUrl ||
													vendor.avatar ||
													'/placeholder-avatar.jpg'
												}
												alt={vendor.name}
												className="w-full h-full object-cover rounded-full"
												onError={(e) => {
													e.target.src = '/placeholder-avatar.jpg';
												}}
											/>
										</Avatar>
										<div>
											<h3 className="font-semibold text-gray-900">
												{vendor.name}
											</h3>
											<div className="flex items-center space-x-1 text-sm text-gray-500">
												<MapPin className="w-3 h-3" />
												<span>{vendor.location}</span>
											</div>
										</div>
									</div>
									<div className="flex items-center space-x-1">
										<Star className="w-4 h-4 text-yellow-400 fill-current" />
										<span className="text-sm font-medium">
											{vendor.rating || 0}
										</span>
									</div>
								</div>
							</CardHeader>
							<CardContent className="space-y-4">
								<p className="text-sm text-gray-600 line-clamp-2">
									{vendor.description}
								</p>
								<div className="flex items-center justify-between text-sm text-gray-500">
									<span>{vendor.totalProjects || 0} Projects</span>
									<span>{vendor.totalProducts || 0} Products</span>
								</div>
								<div className="flex flex-wrap gap-2">
									{vendor.specializations?.slice(0, 2).map((spec, index) => (
										<Badge key={index} variant="secondary" className="text-xs">
											{spec}
										</Badge>
									))}
									{vendor.specializations?.length > 2 && (
										<Badge variant="outline" className="text-xs">
											+{vendor.specializations.length - 2} more
										</Badge>
									)}
								</div>
								<div className="flex items-center space-x-2 pt-2">
									<Button
										onClick={() => handleAddProduct(vendor)}
										size="sm"
										className="flex-1">
										<Plus className="w-4 h-4 mr-2" />
										Add Product
									</Button>
								</div>
							</CardContent>
						</Card>
					))
				)}
			</div>

			{/* Add Product Dialog */}
			<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
				<DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Add Product to {selectedVendor?.name}</DialogTitle>
					</DialogHeader>
					<div className="space-y-4">
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="title">Product Title</Label>
								<Input
									id="title"
									placeholder="Enter product title"
									value={productData.title}
									onChange={(e) =>
										setProductData({ ...productData, title: e.target.value })
									}
								/>
							</div>

							<div className="space-y-2">
								<Label htmlFor="priceRange">Price Range</Label>
								<Input
									id="priceRange"
									placeholder="e.g., $5,000 - $10,000"
									value={productData.priceRange}
									onChange={(e) =>
										setProductData({
											...productData,
											priceRange: e.target.value,
										})
									}
								/>
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="description">Description</Label>
							<Textarea
								id="description"
								placeholder="Describe this product..."
								value={productData.description}
								onChange={(e) =>
									setProductData({
										...productData,
										description: e.target.value,
									})
								}
							/>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="category">Category</Label>
								<Select
									value={productData.category}
									onValueChange={(value) =>
										setProductData({ ...productData, category: value })
									}>
									<SelectTrigger>
										<SelectValue placeholder="Select category" />
									</SelectTrigger>
									<SelectContent>
										{categories.map((category) => (
											<SelectItem key={category} value={category}>
												{category}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							<div className="space-y-2">
								<Label htmlFor="style">Design Style</Label>
								<Select
									value={productData.style}
									onValueChange={(value) =>
										setProductData({ ...productData, style: value })
									}>
									<SelectTrigger>
										<SelectValue placeholder="Select style" />
									</SelectTrigger>
									<SelectContent>
										{designStyles.map((style) => (
											<SelectItem key={style} value={style}>
												{style}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="dimensions">Dimensions</Label>
							<Input
								id="dimensions"
								placeholder="e.g., 12ft x 10ft x 9ft"
								value={productData.dimensions}
								onChange={(e) =>
									setProductData({ ...productData, dimensions: e.target.value })
								}
							/>
						</div>

						<div className="space-y-2">
							<Label>Features</Label>
							<div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
								{featureOptions.map((feature) => (
									<div key={feature} className="flex items-center space-x-2">
										<Checkbox
											id={feature}
											checked={productData.features.includes(feature)}
											onCheckedChange={() => handleFeatureToggle(feature)}
										/>
										<Label htmlFor={feature} className="text-sm">
											{feature}
										</Label>
									</div>
								))}
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="images">Product Images</Label>
							<div className="flex items-center space-x-2">
								<Input
									id="images"
									type="file"
									accept="image/*"
									multiple
									onChange={handleImageUpload}
									className="flex-1"
								/>
								<Upload className="w-4 h-4 text-gray-400" />
							</div>
							{productData.images.length > 0 && (
								<p className="text-sm text-green-600">
									✓ {productData.images.length} image(s) selected
								</p>
							)}
						</div>
					</div>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setIsDialogOpen(false)}
							disabled={submitting}>
							Cancel
						</Button>
						<Button onClick={handleSubmitProduct} disabled={submitting}>
							{submitting ? 'Adding...' : 'Add Product'}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
};

export default AddProduct;
