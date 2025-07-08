import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DollarSign,
  Edit,
  Eye,
  Filter,
  Package,
  Palette,
  Plus,
  Ruler,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import React, { useState } from "react";
import { useAdmin } from "../context/AdminContext";

const ListProducts = () => {
  const { getAllProducts } = useAdmin();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const allProducts = getAllProducts();

  // Get unique categories for filter
  // const categories = [
  // 	...new Set(allProducts.map((product) => product.category).filter(Boolean)),
  // ];

  const filteredProducts = allProducts.filter((product) => {
    const matchesSearch =
      product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.style.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.vendorName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      selectedTab === "all" || product.category === selectedTab;

    return matchesSearch && matchesTab;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return b.id - a.id;
      case "oldest":
        return a.id - b.id;
      case "name":
        return a.title.localeCompare(b.title);
      case "rating":
        return (b.rating || 0) - (a.rating || 0);
      case "vendor":
        return a.vendorName.localeCompare(b.vendorName);
      default:
        return 0;
    }
  });

  const productStats = {
    total: allProducts.length,
    kitchen: allProducts.filter((product) => product.category === "Kitchen")
      .length,
    livingRoom: allProducts.filter(
      (product) => product.category === "Living Room"
    ).length,
    bedroom: allProducts.filter((product) => product.category === "Bedroom")
      .length,
    avgRating:
      allProducts.length > 0
        ? (
            allProducts.reduce(
              (sum, product) => sum + (product.rating || 0),
              0
            ) / allProducts.length
          ).toFixed(1)
        : 0,
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      {/* <div className="flex items-center space-x-2 text-sm text-gray-600">
				<span>Admin</span>
				<span>/</span>
				<span className="text-gray-900 font-medium">List Products</span>
			</div> */}

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Product Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage all design products across vendors.
          </p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Products</p>
                <p className="text-2xl font-bold">{productStats.total}</p>
              </div>
              <Package className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Kitchen</p>
                <p className="text-2xl font-bold text-orange-600">
                  {productStats.kitchen}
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
                  {productStats.livingRoom}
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
                  {productStats.bedroom}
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
                <p className="text-sm text-gray-600">Avg Rating</p>
                <p className="text-2xl font-bold">{productStats.avgRating}</p>
              </div>
              <Star className="w-8 h-8 text-yellow-500" />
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
                  All ({productStats.total})
                </TabsTrigger>
                <TabsTrigger value="Kitchen">
                  Kitchen ({productStats.kitchen})
                </TabsTrigger>
                <TabsTrigger value="Living Room">
                  Living Room ({productStats.livingRoom})
                </TabsTrigger>
                <TabsTrigger value="Bedroom">
                  Bedroom ({productStats.bedroom})
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex gap-4 items-center w-full md:w-auto">
              <div className="relative flex-1 md:w-80">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search products..."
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
                <option value="rating">Highest Rated</option>
                <option value="vendor">Vendor (A-Z)</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedProducts.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-500">
                  No products found matching your criteria.
                </p>
              </CardContent>
            </Card>
          </div>
        ) : (
          sortedProducts.map((product) => (
            <Card
              key={product.id}
              className="hover:shadow-lg transition-shadow"
            >
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {product.title}
                      </h3>
                      <p className="text-sm text-gray-600">
                        by {product.vendorName}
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

                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Palette className="w-4 h-4" />
                      <span>{product.category}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <span>{product.style}</span>
                    </div>
                  </div>

                  {product.priceRange && (
                    <div className="flex items-center space-x-1 text-sm text-gray-600">
                      <DollarSign className="w-4 h-4" />
                      <span>{product.priceRange}</span>
                    </div>
                  )}

                  {product.dimensions && (
                    <div className="flex items-center space-x-1 text-sm text-gray-600">
                      <Ruler className="w-4 h-4" />
                      <span>{product.dimensions}</span>
                    </div>
                  )}

                  {product.rating && (
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                      <span className="text-sm text-gray-600">
                        {product.rating}
                      </span>
                    </div>
                  )}

                  {product.features && product.features.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {product.features.slice(0, 3).map((feature, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="text-xs"
                        >
                          {feature}
                        </Badge>
                      ))}
                      {product.features.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{product.features.length - 3} more
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
                    <span>Product ID: {product.id}</span>
                    <span>Vendor ID: {product.vendorId}</span>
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

export default ListProducts;
