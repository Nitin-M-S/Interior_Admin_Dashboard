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
import { useAdmin } from '../context/AdminContext';

const VendorDetail = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	const { getVendorById } = useAdmin();

	const vendor = getVendorById(id);

	if (!vendor) {
		return (
			<div className="space-y-6">
				<div className="text-center">
					<h1 className="text-2xl font-bold text-gray-900">Vendor Not Found</h1>
					<p className="text-gray-600 mt-2">
						The vendor you're looking for doesn't exist.
					</p>
					<Button
						onClick={() => navigate('/admin/list-vendors')}
						className="mt-4">
						Back to Vendors
					</Button>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			{/* Breadcrumb */}
			<div className="flex items-center space-x-2 text-sm text-gray-600">
				<span>Admin</span>
				<span>/</span>
				<span>Vendors</span>
				<span>/</span>
				<span className="text-gray-900 font-medium">{vendor.name}</span>
			</div>

			{/* Header */}
			<div className="flex items-center justify-between">
				<Button
					variant="outline"
					onClick={() => navigate('/admin/list-vendors')}
					className="flex items-center space-x-2">
					<ArrowLeft className="w-4 h-4" />
					<span>Back to Vendors</span>
				</Button>
				<Button className="flex items-center space-x-2">
					<Edit className="w-4 h-4" />
					<span>Edit Vendor</span>
				</Button>
			</div>

			{/* Vendor Profile Card */}
			<Card>
				<CardContent className="p-6">
					<div className="flex items-start space-x-6">
						<Avatar className="w-24 h-24">
							<img
								src={vendor.avatar}
								alt={vendor.name}
								className="w-full h-full object-cover"
							/>
						</Avatar>

						<div className="flex-1">
							<div className="flex items-start justify-between">
								<div>
									<h1 className="text-2xl font-bold text-gray-900">
										{vendor.name}
									</h1>
									<p className="text-gray-600 mt-1">{vendor.description}</p>

									<div className="flex items-center space-x-6 mt-4">
										<div className="flex items-center space-x-2">
											<MapPin className="w-4 h-4 text-gray-500" />
											<span className="text-sm text-gray-600">
												{vendor.location}
											</span>
										</div>
										<div className="flex items-center space-x-2">
											<Star className="w-4 h-4 text-yellow-500 fill-current" />
											<span className="text-sm text-gray-600">
												{vendor.rating} ({vendor.totalReviews} reviews)
											</span>
										</div>
										<div className="flex items-center space-x-2">
											<Calendar className="w-4 h-4 text-gray-500" />
											<span className="text-sm text-gray-600">
												Joined {new Date(vendor.joinedDate).getFullYear()}
											</span>
										</div>
									</div>

									<div className="flex items-center space-x-6 mt-2">
										<div className="flex items-center space-x-2">
											<Mail className="w-4 h-4 text-gray-500" />
											<span className="text-sm text-gray-600">
												{vendor.email}
											</span>
										</div>
										<div className="flex items-center space-x-2">
											<Phone className="w-4 h-4 text-gray-500" />
											<span className="text-sm text-gray-600">
												{vendor.phone}
											</span>
										</div>
									</div>

									<div className="flex items-center space-x-2 mt-3">
										<Badge
											className={
												vendor.status === 'active'
													? 'bg-green-100 text-green-800'
													: 'bg-yellow-100 text-yellow-800'
											}>
											{vendor.status}
										</Badge>
										<Badge variant="secondary">{vendor.businessType}</Badge>
									</div>
								</div>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardContent className="p-6">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Total Projects</p>
								<p className="text-2xl font-bold text-gray-900">
									{vendor.totalProjects}
								</p>
							</div>
							<Package className="w-8 h-8 text-blue-500" />
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className="p-6">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Categories</p>
								<p className="text-2xl font-bold text-gray-900">
									{vendor.totalCategories}
								</p>
							</div>
							<Palette className="w-8 h-8 text-green-500" />
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className="p-6">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Products</p>
								<p className="text-2xl font-bold text-gray-900">
									{vendor.totalProducts}
								</p>
							</div>
							<Package className="w-8 h-8 text-purple-500" />
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className="p-6">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-gray-600">Monthly Revenue</p>
								<p className="text-2xl font-bold text-gray-900">
									{vendor.monthlyRevenue}
								</p>
								<p
									className={`text-sm ${
										vendor.growth.startsWith('+')
											? 'text-green-600'
											: 'text-red-600'
									}`}>
									{vendor.growth} from last month
								</p>
							</div>
							<TrendingUp className="w-8 h-8 text-orange-500" />
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Tabs */}
			<Tabs defaultValue="categories" className="space-y-6">
				<TabsList>
					<TabsTrigger value="categories">
						Categories ({vendor.categories.length})
					</TabsTrigger>
					<TabsTrigger value="products">
						Products ({vendor.products.length})
					</TabsTrigger>
					<TabsTrigger value="specializations">Specializations</TabsTrigger>
				</TabsList>

				<TabsContent value="categories">
					<Card>
						<CardHeader>
							<div className="flex items-center justify-between">
								<CardTitle>Categories</CardTitle>
								<Button size="sm">
									<Plus className="w-4 h-4 mr-2" />
									Add Category
								</Button>
							</div>
						</CardHeader>
						<CardContent>
							{vendor.categories.length === 0 ? (
								<div className="text-center py-8">
									<p className="text-gray-500">No categories added yet.</p>
								</div>
							) : (
								<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
									{vendor.categories.map((category) => (
										<Card key={category.id} className="border">
											<CardContent className="p-4">
												<h3 className="font-semibold text-gray-900">
													{category.name}
												</h3>
												<p className="text-sm text-gray-600 mt-1">
													{category.description}
												</p>
												{category.parentCategory && (
													<Badge variant="outline" className="mt-2">
														{category.parentCategory}
													</Badge>
												)}
											</CardContent>
										</Card>
									))}
								</div>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="products">
					<Card>
						<CardHeader>
							<div className="flex items-center justify-between">
								<CardTitle>Products</CardTitle>
								<Button size="sm">
									<Plus className="w-4 h-4 mr-2" />
									Add Product
								</Button>
							</div>
						</CardHeader>
						<CardContent>
							{vendor.products.length === 0 ? (
								<div className="text-center py-8">
									<p className="text-gray-500">No products added yet.</p>
								</div>
							) : (
								<div className="grid gap-4">
									{vendor.products.map((product) => (
										<Card key={product.id} className="border">
											<CardContent className="p-4">
												<div className="flex items-start justify-between">
													<div>
														<h3 className="font-semibold text-gray-900">
															{product.title}
														</h3>
														<p className="text-sm text-gray-600 mt-1">
															{product.category} • {product.style}
														</p>
														<p className="text-sm text-gray-600">
															{product.priceRange}
														</p>
														<div className="flex items-center space-x-1 mt-2">
															<Star className="w-4 h-4 text-yellow-500 fill-current" />
															<span className="text-sm text-gray-600">
																{product.rating}
															</span>
														</div>
														<div className="flex flex-wrap gap-1 mt-2">
															{product.features
																.slice(0, 3)
																.map((feature, index) => (
																	<Badge
																		key={index}
																		variant="secondary"
																		className="text-xs">
																		{feature}
																	</Badge>
																))}
														</div>
													</div>
												</div>
											</CardContent>
										</Card>
									))}
								</div>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="specializations">
					<Card>
						<CardHeader>
							<CardTitle>Specializations</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="flex flex-wrap gap-2">
								{vendor.specializations.map((specialization, index) => (
									<Badge key={index} variant="outline" className="text-sm">
										{specialization}
									</Badge>
								))}
							</div>
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
};

export default VendorDetail;
