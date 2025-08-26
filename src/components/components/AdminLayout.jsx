// src/components/AdminLayout.jsx - FIXED LAYOUT
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';
import React, { useState } from 'react';
import AdminSidebar from './AdminSidebar';

const AdminLayout = ({ children }) => {
	const [sidebarOpen, setSidebarOpen] = useState(false);

	return (
		<div className="min-h-screen bg-gray-50">
			{/* Mobile header */}
			<div className="lg:hidden bg-white shadow-sm border-b px-4 py-3 flex items-center justify-between">
				<div className="flex items-center space-x-3">
					<div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
						A
					</div>
					<h1 className="text-lg font-semibold">Admin Panel</h1>
				</div>
				<Button
					variant="ghost"
					size="sm"
					onClick={() => setSidebarOpen(true)}
					className="p-2">
					<Menu className="h-5 w-5" />
				</Button>
			</div>

			<div className="flex">
				{/* Sidebar */}
				<AdminSidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

				{/* Main content - FIXED: Proper spacing for desktop */}
				<div className="flex-1 lg:ml-72">
					<div className="p-4 lg:p-8">{children}</div>
				</div>
			</div>
		</div>
	);
};

export default AdminLayout;
