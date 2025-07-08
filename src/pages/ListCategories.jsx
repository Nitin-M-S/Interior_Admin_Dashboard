import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Edit,
  Eye,
  Filter,
  Package,
  Palette,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import React, { useState } from "react";
import { useAdmin } from "../context/AdminContext";

const ListCategories = () => {
  const { getAllCategories } = useAdmin();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const allCategories = getAllCategories();

  // Get unique parent categories for filter
  // const parentCategories = [
  // 	...new Set(allCategories.map((cat) => cat.parentCategory).filter(Boolean)),
  // ];

  const filteredCategories = allCategories.filter((category) => {
    const matchesSearch =
      category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.vendorName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      selectedTab === "all" || category.parentCategory === selectedTab;

    return matchesSearch && matchesTab;
  });

  const sortedCategories = [...filteredCategories].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return b.id - a.id;
      case "oldest":
        return a.id - b.id;
      case "name":
        return a.name.localeCompare(b.name);
      case "vendor":
        return a.vendorName.localeCompare(b.vendorName);
      default:
        return 0;
    }
  });

  const categoryStats = {
    total: allCategories.length,
    kitchen: allCategories.filter((cat) => cat.parentCategory === "Kitchen")
      .length,
    livingRoom: allCategories.filter(
      (cat) => cat.parentCategory === "Living Room"
    ).length,
    bedroom: allCategories.filter((cat) => cat.parentCategory === "Bedroom")
      .length,
    bathroom: allCategories.filter((cat) => cat.parentCategory === "Bathroom")
      .length,
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      {/* <div className="flex items-center space-x-2 text-sm text-gray-600">
				<span>Admin</span>
				<span>/</span>
				<span className="text-gray-900 font-medium">List Categories</span>
			</div> */}

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Category Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage all design categories across vendors.
          </p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Add Category
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Categories</p>
                <p className="text-2xl font-bold">{categoryStats.total}</p>
              </div>
              <Palette className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Kitchen</p>
                <p className="text-2xl font-bold text-orange-600">
                  {categoryStats.kitchen}
                </p>
              </div>
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Living Room</p>
                <p className="text-2xl font-bold text-green-600">
                  {categoryStats.livingRoom}
                </p>
              </div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Bedroom</p>
                <p className="text-2xl font-bold text-purple-600">
                  {categoryStats.bedroom}
                </p>
              </div>
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Bathroom</p>
                <p className="text-2xl font-bold text-blue-600">
                  {categoryStats.bathroom}
                </p>
              </div>
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <Tabs
              value={selectedTab}
              onValueChange={setSelectedTab}
              className="w-full md:w-auto"
            >
              <TabsList>
                <TabsTrigger value="all">
                  All ({categoryStats.total})
                </TabsTrigger>
                <TabsTrigger value="Kitchen">
                  Kitchen ({categoryStats.kitchen})
                </TabsTrigger>
                <TabsTrigger value="Living Room">
                  Living Room ({categoryStats.livingRoom})
                </TabsTrigger>
                <TabsTrigger value="Bedroom">
                  Bedroom ({categoryStats.bedroom})
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex gap-4 items-center w-full md:w-auto">
              <div className="relative flex-1 md:w-80">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search categories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              <select
                className="px-3 py-2 border rounded-lg text-sm"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name">Name (A-Z)</option>
                <option value="vendor">Vendor (A-Z)</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedCategories.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-500">
                  No categories found matching your criteria.
                </p>
              </CardContent>
            </Card>
          </div>
        ) : (
          sortedCategories.map((category) => (
            <Card
              key={category.id}
              className="hover:shadow-lg transition-shadow"
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {category.name}
                        </h3>
                        <p className="text-sm text-gray-600">
                          by {category.vendorName}
                        </p>
                      </div>
                      <div className="flex space-x-1">
                        <Button size="sm" variant="ghost">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <p className="text-gray-700 text-sm mb-3">
                      {category.description}
                    </p>

                    {category.parentCategory && (
                      <Badge variant="outline" className="mb-3">
                        {category.parentCategory}
                      </Badge>
                    )}

                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Category ID: {category.id}</span>
                      <span>Vendor ID: {category.vendorId}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default ListCategories;
