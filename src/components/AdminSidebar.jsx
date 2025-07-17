// src/components/AdminSidebar.jsx - FIXED PROFILE SECTION
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
	Eye,
	LayoutDashboard,
	List,
	LogOut,
	MessageSquare,
	Package,
	Palette,
	Plus,
	Settings,
	ShoppingCart,
	Star,
	User,
	UserPlus,
	Users,
	X,
} from 'lucide-react';
import React from 'react';
import { useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';

const AdminSidebar = ({ isOpen, setIsOpen }) => {
	const location = useLocation();
	const { isAuthenticated, admin } = useSelector((state) => state.auth);

	const navItems = [
		{ title: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
		{ title: 'Admin Settings', href: '/admin/admin-detail', icon: Settings },
		{ title: 'Views', href: '/admin/views', icon: Eye },

		{
			title: 'Category Management',
			href: '/admin/category-management',
			icon: Palette,
		},
		{
			title: 'Product Management',
			href: '/admin/product-management',
			icon: Package,
		},
		{ title: 'Vendor Management', href: '/admin/list-vendors', icon: Users },
		{ title: 'Add Vendor', href: '/admin/add-vendor', icon: UserPlus },

		{ title: 'List Categories', href: '/admin/list-categories', icon: List },
		{
			title: 'List Products',
			href: '/admin/list-products',
			icon: ShoppingCart,
		},
	];

	const handleLogout = () => {
		try {
			localStorage.removeItem('token');
			localStorage.removeItem('admin');
			localStorage.removeItem('user');
			localStorage.removeItem('vendor');
			window.location.href = '/login';
		} catch (error) {
			console.error('Logout error:', error);
			window.location.href = '/login';
		}
	};

	const cleanAdminData = {
		name: admin?.name?.replace(/['"]/g, '') || '',
		email: admin?.email?.replace(/['"]/g, '') || '',
		role: admin?.role?.replace(/['"]/g, '') || 'Administrator',
	};

	const getAdminInitials = () => {
		if (!cleanAdminData.name) return '';
		const names = cleanAdminData.name.trim().split(' ');
		if (names.length >= 2) {
			return `${names[0][0]}${names[1][0]}`.toUpperCase();
		}
		return cleanAdminData.name[0]?.toUpperCase() || '';
	};

	if (!isAuthenticated) {
		return null;
	}

	return (
		<>
			{isOpen && (
				<div
					className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
					onClick={() => setIsOpen(false)}
				/>
			)}

			<div
				className={cn(
					'fixed top-0 left-0 h-full bg-white shadow-lg z-50 transform transition-transform duration-300 ease-in-out',
					'w-64 lg:w-72',
					isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
				)}>
				<div className="p-6 border-b bg-gradient-to-r from-blue-600 to-blue-700">
					<div className="flex items-center justify-between">
						<div className="flex items-center space-x-3">
							<div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
								<User className="w-6 h-6 text-white" />
							</div>
							<div>
								<h2 className="text-lg font-semibold text-white">
									Admin Panel
								</h2>
								<p className="text-sm text-blue-100">System Management</p>
							</div>
						</div>
						<Button
							variant="ghost"
							size="sm"
							onClick={() => setIsOpen(false)}
							className="lg:hidden text-white hover:bg-white/20">
							<X className="h-4 w-4" />
						</Button>
					</div>
				</div>

				<div className="p-4 border-b bg-gray-50">
					<div className="flex items-center space-x-3">
						<div className="relative">
							{cleanAdminData.name ? (
								<div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold shadow-lg">
									{getAdminInitials()}
								</div>
							) : (
								<div className="w-10 h-10 bg-gray-400 rounded-full flex items-center justify-center">
									<User className="w-5 h-5 text-white" />
								</div>
							)}

							<div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
						</div>

						<div className="flex-1 min-w-0">
							{cleanAdminData.name ? (
								<>
									<p className="font-semibold text-sm text-gray-900 truncate">
										{cleanAdminData.name}
									</p>
									<p className="text-xs text-gray-600 truncate">
										{cleanAdminData.role}
									</p>
								</>
							) : (
								<>
									<p className="font-semibold text-sm text-gray-900">
										System Administrator
									</p>
									<p className="text-xs text-gray-600">Admin Account</p>
								</>
							)}
						</div>
					</div>

					{/* Email display */}
					{cleanAdminData.email && (
						<div className="mt-3 pt-3 border-t border-gray-200">
							<div className="flex items-center space-x-2">
								<div className="w-4 h-4 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
									<div className="w-2 h-2 bg-blue-500 rounded-full"></div>
								</div>
								<p className="text-xs text-gray-600 truncate">
									{cleanAdminData.email}
								</p>
							</div>
						</div>
					)}
				</div>

				{/* Navigation */}
				<nav className="flex-1 p-4 space-y-1 overflow-y-auto">
					{navItems.map((item) => {
						const Icon = item.icon;
						const isActive = location.pathname === item.href;

						return (
							<Link
								key={item.href}
								to={item.href}
								className={cn(
									'flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 group',
									isActive
										? 'bg-blue-50 text-blue-700 shadow-sm border border-blue-100'
										: 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
								)}
								onClick={() => setIsOpen(false)}>
								<Icon
									className={cn(
										'h-5 w-5 transition-colors flex-shrink-0',
										isActive
											? 'text-blue-600'
											: 'text-gray-500 group-hover:text-gray-700'
									)}
								/>
								<span className="font-medium truncate">{item.title}</span>
								{isActive && (
									<div className="w-1.5 h-1.5 bg-blue-600 rounded-full ml-auto flex-shrink-0"></div>
								)}
							</Link>
						);
					})}
				</nav>

				{/* Logout */}
				<div className="p-4 border-t bg-gray-50">
					<Button
						variant="ghost"
						onClick={handleLogout}
						className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors">
						<LogOut className="h-4 w-4 mr-3" />
						<span className="font-medium">Sign Out</span>
					</Button>
				</div>
			</div>
		</>
	);
};

export default AdminSidebar;
