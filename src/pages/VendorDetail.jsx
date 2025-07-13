import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
	ArrowLeft,
	Calendar,
	Edit,
	Globe,
	Mail,
	MapPin,
	Package,
	Palette,
	Phone,
	Plus,
	Star,
	TrendingUp,
	Users,
} from 'lucide-react';
import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useVendor } from '../context/VendorContext';

const VendorDetail = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	const { getVendorById, loading, error } = useVendor();

	const vendor = getVendorById(id);

	if (loading) {
		return (
			<div className="space-y-6">
				<div className="text-center py-8">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
					<p className="mt-4 text-gray-600">Loading vendor details...</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="space-y-6">
				<div className="text-center py-8">
					<p className="text-red-600">Error loading vendor: {error}</p>
				</div>
			</div>
		);
	}

	if (!vendor) {
		return (
			<div className="space-y-6">
				<div className="text-center py-12">
					<Users className="w-16 h-16 mx-auto text-gray-400 mb-4" />
					<h2 className="text-xl font-semibold text-gray-900 mb-2">
						Vendor Not Found
					</h2>
					<p className="text-gray-600 mb-4">
						The vendor you're looking for doesn't exist.
					</p>
					<Button onClick={() => navigate('/list-vendors')}>
						<ArrowLeft className="w-4 h-4 mr-2" />
						Back to Vendors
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
					onClick={() => navigate('/list-vendors')}
					className="flex items-center space-x-2">
					<ArrowLeft className="w-4 h-4" />
					<span>Back to Vendors</span>
				</Button>
				<div className="flex items-center space-x-2">
					<Button variant="outline" size="sm">
						<Edit className="w-4 h-4 mr-2" />
						Edit Vendor
					</Button>
					<Button size="sm">
						<Plus className="w-4 h-4 mr-2" />
						Add Product
					</Button>
				</div>
			</div>

			{/* Vendor Profile */}
			<Card>
				<CardContent className="p-6">
					<div className="flex items-start space-x-6">
						<Avatar className="w-20 h-20">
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
						<div className="flex-1">
							<div className="flex items-center justify-between mb-2">
								<h1 className="text-2xl font-bold text-gray-900">
									{vendor.name}
								</h1>
								<Badge
									variant={
										vendor.status === 'active' ? 'default' : 'secondary'
									}>
									{vendor.status}
								</Badge>
							</div>
							<p className="text-gray-600 mb-4">{vendor.description}</p>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div className="flex items-center space-x-2 text-sm text-gray-600">
									<MapPin className="w-4 h-4" />
									<span>{vendor.location}</span>
								</div>
								<div className="flex items-center space-x-2 text-sm text-gray-600">
									<Mail className="w-4 h-4" />
									<span>{vendor.email}</span>
								</div>
								<div className="flex items-center space-x-2 text-sm text-gray-600">
									<Phone className="w-4 h-4" />
									<span>{vendor.phone}</span>
								</div>
								<div className="flex items-center space-x-2 text-sm text-gray-600">
									<Calendar className="w-4 h-4" />
									<span>Joined {vendor.joinedDate}</span>
								</div>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Total Projects</p>
								<p className="text-2xl font-bold">
									{vendor.totalProjects || 0}
								</p>
							</div>
							<Package className="w-8 h-8 text-blue-600" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Categories</p>
								<p className="text-2xl font-bold">
									{vendor.totalCategories || 0}
								</p>
							</div>
							<Palette className="w-8 h-8 text-green-600" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Products</p>
								<p className="text-2xl font-bold">
									{vendor.totalProducts || 0}
								</p>
							</div>
							<Users className="w-8 h-8 text-purple-600" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Monthly Revenue</p>
								<p className="text-2xl font-bold">
									{vendor.monthlyRevenue || '₹0'}
								</p>
								<p className="text-sm text-green-600 flex items-center">
									<TrendingUp className="w-3 h-3 mr-1" />
									{vendor.growth || '0%'} from last month
								</p>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Details Tabs */}
			<Tabs defaultValue="categories" className="space-y-4">
				<TabsList>
					<TabsTrigger value="categories">Categories</TabsTrigger>
					<TabsTrigger value="products">Products</TabsTrigger>
					<TabsTrigger value="specializations">Specializations</TabsTrigger>
				</TabsList>

				<TabsContent value="categories" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								<span>Categories</span>
								<Button size="sm">
									<Plus className="w-4 h-4 mr-2" />
									Add Category
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							{vendor.categories && vendor.categories.length > 0 ? (
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									{vendor.categories.map((category) => (
										<Card key={category.id} className="p-4">
											<h3 className="font-semibold text-gray-900 mb-2">
												{category.name}
											</h3>
											<p className="text-sm text-gray-600 mb-2">
												{category.description}
											</p>
											{category.parentCategory && (
												<Badge variant="secondary" className="text-xs">
													{category.parentCategory}
												</Badge>
											)}
										</Card>
									))}
								</div>
							) : (
								<div className="text-center py-8">
									<Palette className="w-12 h-12 mx-auto text-gray-400 mb-4" />
									<h3 className="text-lg font-medium text-gray-900 mb-2">
										No categories added yet
									</h3>
									<p className="text-gray-500">
										Add categories to showcase the vendor's expertise.
									</p>
								</div>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="products" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								<span>Products</span>
								<Button size="sm">
									<Plus className="w-4 h-4 mr-2" />
									Add Product
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							{vendor.products && vendor.products.length > 0 ? (
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									{vendor.products.map((product) => (
										<Card key={product.id} className="p-4">
											<h3 className="font-semibold text-gray-900 mb-2">
												{product.title}
											</h3>
											<div className="flex items-center space-x-2 mb-2">
												<Badge variant="secondary" className="text-xs">
													{product.category}
												</Badge>
												<Badge variant="outline" className="text-xs">
													{product.style}
												</Badge>
											</div>
											<div className="flex items-center justify-between">
												<span className="text-sm font-medium text-gray-900">
													{product.priceRange}
												</span>
												<div className="flex items-center space-x-1">
													<Star className="w-4 h-4 text-yellow-400 fill-current" />
													<span className="text-sm text-gray-600">
														{product.rating || 0}
													</span>
												</div>
											</div>
										</Card>
									))}
								</div>
							) : (
								<div className="text-center py-8">
									<Package className="w-12 h-12 mx-auto text-gray-400 mb-4" />
									<h3 className="text-lg font-medium text-gray-900 mb-2">
										No products added yet
									</h3>
									<p className="text-gray-500">
										Add products to showcase the vendor's work.
									</p>
								</div>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="specializations" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Specializations</CardTitle>
						</CardHeader>
						<CardContent>
							{vendor.specializations && vendor.specializations.length > 0 ? (
								<div className="flex flex-wrap gap-2">
									{vendor.specializations.map((spec, index) => (
										<Badge key={index} variant="secondary">
											{spec}
										</Badge>
									))}
								</div>
							) : (
								<div className="text-center py-8">
									<Star className="w-12 h-12 mx-auto text-gray-400 mb-4" />
									<h3 className="text-lg font-medium text-gray-900 mb-2">
										No specializations listed
									</h3>
									<p className="text-gray-500">
										Add specializations to highlight expertise areas.
									</p>
								</div>
							)}
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
};

export default VendorDetail;
