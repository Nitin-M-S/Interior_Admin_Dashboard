import { Button } from '@/components/ui/button';
import { Bell, Menu, Search, User } from 'lucide-react';
import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AdminProvider } from '../context/AdminContext';
import AdminSidebar from './AdminSidebar';

const AdminLayout = () => {
	const [sidebarOpen, setSidebarOpen] = useState(false);

	return (
		<AdminProvider>
			<div className="flex h-screen bg-gray-50">
				{/* Sidebar */}
				<AdminSidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

				{/* Main Content */}
				<div className="flex-1 flex flex-col overflow-hidden">
					{/* Header */}
					<header className="bg-white shadow-sm border-b px-4 py-4">
						<div className="flex items-center justify-between">
							<div className="flex items-center space-x-4">
								<Button
									variant="ghost"
									size="sm"
									onClick={() => setSidebarOpen(!sidebarOpen)}
									className="lg:hidden">
									<Menu className="h-5 w-5" />
								</Button>
								<h1 className="text-xl font-semibold text-gray-900">
									Admin Dashboard
								</h1>
							</div>

							<div className="flex items-center space-x-4">
								<Button variant="ghost" size="sm">
									<Search className="h-5 w-5" />
								</Button>
								<Button variant="ghost" size="sm">
									<Bell className="h-5 w-5" />
								</Button>
								<Button variant="ghost" size="sm">
									<img
										src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face"
										alt="Admin"
										className="w-8 h-8 rounded-full"
									/>
								</Button>
							</div>
						</div>
					</header>

					{/* Main Content Area */}
					<main className="flex-1 overflow-y-auto p-6">
						<Outlet />
					</main>
				</div>
			</div>
		</AdminProvider>
	);
};

export default AdminLayout;
