import React, { createContext, useContext, useState } from 'react';

const AdminContext = createContext();

export const useAdmin = () => {
	const context = useContext(AdminContext);
	if (!context) {
		throw new Error('useAdmin must be used within AdminProvider');
	}
	return context;
};

export const AdminProvider = ({ children }) => {
	// Initial vendors data
	const [vendors, setVendors] = useState([
		{
			id: 1,
			name: 'De Panache',
			description:
				'Interior design and execution firm specializing in luxury residential spaces',
			location: 'Bangalore, India',
			rating: 4.8,
			totalProjects: 245,
			totalProducts: 89,
			totalCategories: 12,
			email: 'info@depanache.com',
			phone: '+91 98765 43210',
			avatar:
				'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=150&h=150&fit=crop&crop=face',
			specializations: ['Kitchen', 'Living Room', 'Bedroom'],
			joinedDate: '2015-03-15',
			status: 'active',
			monthlyRevenue: '₹2,45,000',
			growth: '+15%',
			lastActive: '2 hours ago',
			totalReviews: 156,
			businessType: 'Interior Design Studio',
			categories: [
				{
					id: 1,
					name: 'Kitchen',
					description: 'Modern kitchen designs',
					parentCategory: 'Kitchen',
				},
				{
					id: 2,
					name: 'Living Room',
					description: 'Contemporary living spaces',
					parentCategory: 'Living Room',
				},
				{
					id: 3,
					name: 'Bedroom',
					description: 'Luxury bedroom designs',
					parentCategory: 'Bedroom',
				},
			],
			products: [
				{
					id: 1,
					title: 'Modern Kitchen Design',
					category: 'Kitchen',
					style: 'Modern',
					priceRange: '$8,000 - $12,000',
					rating: 4.8,
					features: [
						'Custom cabinetry',
						'Marble countertops',
						'Smart appliances',
					],
				},
			],
		},
		{
			id: 2,
			name: 'Urban Spaces',
			description: 'Contemporary design solutions for modern living spaces',
			location: 'Mumbai, India',
			rating: 4.6,
			totalProjects: 189,
			totalProducts: 156,
			totalCategories: 8,
			email: 'hello@urbanspaces.in',
			phone: '+91 87654 32109',
			avatar:
				'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
			specializations: ['Home Office', 'Lighting', 'Furniture'],
			joinedDate: '2018-07-22',
			status: 'active',
			monthlyRevenue: '₹1,89,000',
			growth: '+8%',
			lastActive: '1 day ago',
			totalReviews: 203,
			businessType: 'Architecture Firm',
			categories: [
				{
					id: 4,
					name: 'Home Office',
					description: 'Productive workspaces',
					parentCategory: 'Home Office',
				},
				{
					id: 5,
					name: 'Lighting',
					description: 'Designer lighting solutions',
					parentCategory: 'Lighting',
				},
			],
			products: [
				{
					id: 2,
					title: 'Contemporary Office',
					category: 'Home Office',
					style: 'Contemporary',
					priceRange: '$5,000 - $8,000',
					rating: 4.6,
					features: [
						'Ergonomic furniture',
						'Smart storage',
						'Natural lighting',
					],
				},
			],
		},
	]);

	const [categories, setCategories] = useState([]);
	const [products, setProducts] = useState([]);
	const [reviews, setReviews] = useState([
		{
			id: 1,
			vendorName: 'De Panache',
			clientName: 'Sarah Johnson',
			rating: 5,
			comment: 'Exceptional work! They transformed our home beautifully.',
			date: '2025-07-01',
			status: 'approved',
			projectType: 'Living Room Design',
		},
		{
			id: 2,
			vendorName: 'Urban Spaces',
			clientName: 'Michael Chen',
			rating: 4,
			comment: 'Great design sense and professional service.',
			date: '2025-06-28',
			status: 'pending',
			projectType: 'Kitchen Renovation',
		},
	]);

	// Add vendor
	const addVendor = (vendorData) => {
		const newVendor = {
			...vendorData,
			id: Date.now(),
			totalProjects: 0,
			totalProducts: 0,
			totalCategories: 0,
			rating: 0,
			status: 'pending',
			monthlyRevenue: '₹0',
			growth: '0%',
			lastActive: 'Just now',
			totalReviews: 0,
			categories: [],
			products: [],
		};
		setVendors((prev) => [...prev, newVendor]);
		return newVendor;
	};

	// Add category to vendor
	const addCategoryToVendor = (vendorId, categoryData) => {
		const newCategory = {
			...categoryData,
			id: Date.now(),
			vendorId: vendorId,
		};

		setVendors((prev) =>
			prev.map((vendor) =>
				vendor.id === vendorId
					? {
							...vendor,
							categories: [...vendor.categories, newCategory],
							totalCategories: vendor.totalCategories + 1,
					  }
					: vendor
			)
		);

		setCategories((prev) => [...prev, newCategory]);
		return newCategory;
	};

	// Add product to vendor
	const addProductToVendor = (vendorId, productData) => {
		const newProduct = {
			...productData,
			id: Date.now(),
			vendorId: vendorId,
		};

		setVendors((prev) =>
			prev.map((vendor) =>
				vendor.id === vendorId
					? {
							...vendor,
							products: [...vendor.products, newProduct],
							totalProducts: vendor.totalProducts + 1,
					  }
					: vendor
			)
		);

		setProducts((prev) => [...prev, newProduct]);
		return newProduct;
	};

	// Get vendor by ID
	const getVendorById = (id) => {
		return vendors.find((vendor) => vendor.id === parseInt(id));
	};

	// Get all categories
	const getAllCategories = () => {
		return vendors.flatMap((vendor) =>
			vendor.categories.map((category) => ({
				...category,
				vendorName: vendor.name,
				vendorId: vendor.id,
			}))
		);
	};

	// Get all products
	const getAllProducts = () => {
		return vendors.flatMap((vendor) =>
			vendor.products.map((product) => ({
				...product,
				vendorName: vendor.name,
				vendorId: vendor.id,
			}))
		);
	};

	const value = {
		vendors,
		categories,
		products,
		reviews,
		addVendor,
		addCategoryToVendor,
		addProductToVendor,
		getVendorById,
		getAllCategories,
		getAllProducts,
	};

	return (
		<AdminContext.Provider value={value}>{children}</AdminContext.Provider>
	);
};
