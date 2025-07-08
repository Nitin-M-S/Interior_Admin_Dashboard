import { Button } from "@/components/ui/button";
import { Bell, Menu, Search, User } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { AdminProvider } from "../context/AdminContext";
import AdminSidebar from "./AdminSidebar";

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const dropdownRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const location = useLocation();

  const formatPath = (path) => {
    return path
      .replace(/^\/+|\/+$/g, "") // remove leading/trailing slashes
      .split(/[/_\-\s]+/) // split on /, _, -, or spaces
      .filter(Boolean) // remove empty strings
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  const handleLogout = () => {
    // Add your logout logic here
    console.log("Logging out...");
    navigate("/admin/login");
  };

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
                  className="lg:hidden"
                >
                  <Menu className="h-5 w-5" />
                </Button>
                <h1 className="text-2xl font-bold text-black">
                  {formatPath(location.pathname)}
                </h1>
              </div>

              <div className="flex items-center space-x-4">
                <Button variant="ghost" size="sm">
                  <Search className="h-5 w-5" />
                </Button>
                <div className="relative" ref={dropdownRef}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowNotifications((prev) => !prev)}
                  >
                    <Bell className="h-5 w-5 text-yellow-500" />
                  </Button>

                  {showNotifications && (
                    <div className="absolute right-0 mt-2 w-64 bg-white shadow-lg rounded-lg border z-50">
                      <div className="p-3 font-semibold border-b">
                        Notifications
                      </div>
                      <ul className="max-h-60 overflow-y-auto">
                        <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm">
                          💬 You have a new message
                        </li>
                        <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm">
                          💬 You have a new message
                        </li>
                        <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm">
                          💬 You have a new message
                        </li>
                      </ul>
                      <div className="p-2 border-t text-center text-sm text-blue-600 hover:underline cursor-pointer">
                        View all
                      </div>
                    </div>
                  )}
                </div>
                {/* Profile Dropdown */}
                <div className="relative" ref={profileRef}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowProfileMenu((prev) => !prev)}
                  >
                    <img
                      src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face"
                      alt="Admin"
                      className="w-8 h-8 rounded-full"
                    />
                  </Button>

                  {showProfileMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-lg border z-50">
                      <button
                        onClick={() => navigate("/admin/profile")}
                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100"
                      >
                        View Profile
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-100"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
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
