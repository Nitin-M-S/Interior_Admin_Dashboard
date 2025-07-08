import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Eye,
  LayoutDashboard,
  List,
  LogOut,
  Package,
  Plus,
  ShoppingCart,
  Star,
  Users,
  X,
} from "lucide-react";
import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const AdminSidebar = ({ isOpen, setIsOpen }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    {
      title: "Dashboard",
      href: "/vendor/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Views",
      href: "/vendor/views",
      icon: Eye,
    },
    {
      title: "Add Category",
      href: "/vendor/add-category",
      icon: Plus,
    },
    {
      title: "Add Product",
      href: "/vendor/add-product",
      icon: Package,
    },
    {
      title: "Reviews",
      href: "/vendor/reviews",
      icon: Star,
    },
    {
      title: "List Categories",
      href: "/vendor/list-categories",
      icon: List,
    },
    {
      title: "List Products",
      href: "/vendor/list-products",
      icon: ShoppingCart,
    },
    // {
    // 	title: 'Add Vendor',
    // 	href: '/vendor/add-vendor',
    // 	icon: Users,
    // },
    // {
    // 	title: 'List Vendors',
    // 	href: '/vendor/list-vendors',
    // 	icon: Users,
    // },
  ];

  const handleLogout = () => {
    navigate("/vendor");
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <LayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <Link to={"/vendor/dashboard"}>
              <span className="text-xl font-bold text-gray-900">
                Interior 5D
              </span>
            </Link>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsOpen(false)}
            className="lg:hidden"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="mt-8 px-4">
          <div className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;

              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "flex items-center space-x-3   px-4 py-3 rounded-lg transition-colors",
                    isActive
                      ? "bg-black text-gray-200  text-md   "
                      : "text-gray-700 hover:bg-gray-100 "
                  )}
                  onClick={() => setIsOpen(false)}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.title}</span>
                </Link>
              );
            })}
          </div>

          <div className="mt-8 pt-8 border-t">
            <Button
              variant="ghost"
              className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={handleLogout}
            >
              <LogOut className="h-5 w-5 mr-3" />
              Logout
            </Button>
          </div>
        </nav>
      </div>
    </>
  );
};

export default AdminSidebar;
