import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowUpRight,
  Eye,
  Home,
  MessageSquare,
  Package,
  Palette,
  Plus,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";
import React from "react";

const AdminDashboard = () => {
  const stats = [
    {
      title: "Total Designs",
      value: "2,845",
      change: "+12%",
      icon: Home,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Design Categories",
      value: "156",
      change: "+8%",
      icon: Palette,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Client Messages",
      value: "1,234",
      change: "+23%",
      icon: MessageSquare,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "Avg. Rating",
      value: "4.8",
      change: "+0.2",
      icon: Star,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
    },
  ];

  const recentActivities = [
    {
      id: 1,
      type: "Design",
      title: "New Modern Kitchen Design added",
      vendor: "De Panache",
      time: "2 hours ago",
      status: "active",
    },
    {
      id: 2,
      type: "Review",
      title: "5-star review for Luxury Bedroom",
      vendor: "Urban Spaces",
      time: "4 hours ago",
      status: "pending",
    },
    {
      id: 3,
      type: "Vendor",
      title: "New interior designer registered",
      vendor: "Classic Interiors",
      time: "1 day ago",
      status: "active",
    },
    {
      id: 4,
      type: "Category",
      title: "Living Room category updated",
      vendor: "Admin",
      time: "2 days ago",
      status: "completed",
    },
  ];

  const topVendors = [
    {
      id: 1,
      name: "De Panache",
      products: 245,
      rating: 4.9,
      revenue: "₹12,50,000",
      avatar:
        "https://readdy.ai/api/search-image?query=modern%20interior%20design%20company%20logo%20with%20elegant%20typography%20and%20minimalist%20design%20elements&width=100&height=100&seq=1&orientation=squarish",
      specialty: "Luxury Residential",
    },
    {
      id: 2,
      name: "Urban Spaces",
      products: 189,
      rating: 4.8,
      revenue: "₹9,85,000",
      avatar:
        "https://readdy.ai/api/search-image?query=contemporary%20interior%20design%20studio%20logo%20with%20urban%20elements%20and%20modern%20typography&width=100&height=100&seq=2&orientation=squarish",
      specialty: "Contemporary Design",
    },
    {
      id: 3,
      name: "Classic Interiors",
      products: 156,
      rating: 4.7,
      revenue: "₹8,72,000",
      avatar:
        "https://readdy.ai/api/search-image?query=classic%20traditional%20interior%20design%20company%20logo%20with%20heritage%20elements%20and%20elegant%20styling&width=100&height=100&seq=3&orientation=squarish",
      specialty: "Traditional & Heritage",
    },
    {
      id: 4,
      name: "Minimal Studio",
      products: 134,
      rating: 4.6,
      revenue: "₹7,68,000",
      avatar:
        "https://readdy.ai/api/search-image?query=minimalist%20interior%20design%20studio%20logo%20with%20clean%20lines%20and%20simple%20typography&width=100&height=100&seq=4&orientation=squarish",
      specialty: "Minimalist Design",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      {/* <div className="flex items-center space-x-2 text-sm text-gray-600">
				<span>Admin</span>
				<span>/</span>
				<span className="text-gray-900 font-medium">Dashboard</span>
			</div> */}

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Interior Design Dashboard
          </h1>
          <p className="text-gray-600 mt-1">
            Welcome back! Here's what's happening with your design platform.
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" size="sm">
            <Eye className="w-4 h-4 mr-2" />
            View Reports
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Add New Design
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stat.value}
                  </p>
                  <p className="text-sm text-green-600 mt-1 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    {stat.change} from last month
                  </p>
                </div>
                <div className={`p-3 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activities */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Recent Activities</span>
              <Button variant="ghost" size="sm">
                View All
                <ArrowUpRight className="w-4 h-4 ml-1" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {activity.title}
                      </p>
                      <p className="text-sm text-gray-600">{activity.vendor}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge
                      variant={
                        activity.status === "active"
                          ? "default"
                          : activity.status === "pending"
                          ? "secondary"
                          : "outline"
                      }
                    >
                      {activity.status}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      {activity.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Interior Designers */}
        <Card>
          <CardHeader>
            <CardTitle>Top Interior Designers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topVendors.map((vendor, index) => (
                <div
                  key={vendor.id}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center absolute -top-1 -left-1 z-10">
                        <span className="text-xs font-medium text-blue-600">
                          {index + 1}
                        </span>
                      </div>
                      <Avatar className="w-10 h-10">
                        <img
                          src={vendor.avatar}
                          alt={vendor.name}
                          className="w-full h-full object-cover rounded-full"
                        />
                      </Avatar>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{vendor.name}</p>
                      <p className="text-xs text-gray-500">
                        {vendor.specialty}
                      </p>
                      <p className="text-sm text-gray-600">
                        {vendor.products} designs
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">
                      {vendor.revenue}
                    </p>
                    <div className="flex items-center space-x-1">
                      <Star className="w-3 h-3 text-yellow-500 fill-current" />
                      <span className="text-sm text-gray-600">
                        {vendor.rating}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex flex-col">
              <Home className="w-6 h-6 mb-2" />
              <span>Add Design</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col">
              <Users className="w-6 h-6 mb-2" />
              <span>Add Designer</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col">
              <Palette className="w-6 h-6 mb-2" />
              <span>Add Category</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col">
              <Eye className="w-6 h-6 mb-2" />
              <span>View Analytics</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
