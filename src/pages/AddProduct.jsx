import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  MapPin,
  Package,
  Palette,
  Plus,
  Ruler,
  Search,
  Star,
  Upload,
} from "lucide-react";
import React, { useState } from "react";

const AddProduct = () => {
  const [searchVendor, setSearchVendor] = useState("");
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [productData, setProductData] = useState({
    title: "",
    description: "",
    category: "",
    style: "",
    priceRange: "",
    dimensions: "",
    features: [],
    images: [],
    rating: 0,
    isActive: true,
  });
  const designStyles = [
    "Modern",
    "Contemporary",
    "Traditional",
    "Minimalist",
    "Industrial",
    "Scandinavian",
    "Bohemian",
    "Mid-Century",
    "Farmhouse",
    "Luxury",
    "Transitional",
    "Eclectic",
    "Art Deco",
    "Colonial",
    "Mediterranean",
  ];

  // Interior Categories
  const categories = [
    "Kitchen",
    "Living Room",
    "Bedroom",
    "Bathroom",
    "Dining Room",
    "Home Office",
    "Kids Room",
    "Wardrobe",
    "Balcony",
    "Entryway",
  ];

  const featureOptions = [
    "Custom cabinetry",
    "Marble countertops",
    "Smart appliances",
    "Island with seating",
    "Walk-in closet",
    "En-suite bathroom",
    "Built-in storage",
    "Natural lighting",
    "Hardwood flooring",
    "Designer fixtures",
    "Energy efficient",
    "Space saving",
    "Eco-friendly materials",
    "Smart home integration",
    "Premium finishes",
  ];

  const vendors = [
    {
      id: 1,
      name: "De Panache",
      description:
        "Interior design and execution firm specializing in luxury residential spaces",
      location: "Bangalore, India",
      rating: 4.8,
      projects: 245,
      email: "info@depanache.com",
      phone: "+91 98765 43210",
      avatar:
        "https://readdy.ai/api/search-image?query=modern%20interior%20design%20company%20logo%20with%20elegant%20typography%20and%20minimalist%20design%20elements&width=100&height=100&seq=1&orientation=squarish",
      categories: ["Kitchen", "Living Room", "Bedroom"],
      totalProducts: 89,
      joinedDate: "2015-03-15",
    },
    {
      id: 2,
      name: "Urban Spaces",
      description: "Contemporary design solutions for modern living spaces",
      location: "Mumbai, India",
      rating: 4.6,
      projects: 189,
      email: "hello@urbanspaces.in",
      phone: "+91 87654 32109",
      avatar:
        "https://readdy.ai/api/search-image?query=contemporary%20interior%20design%20studio%20logo%20with%20urban%20elements%20and%20modern%20typography&width=100&height=100&seq=2&orientation=squarish",
      categories: ["Home Office", "Lighting", "Furniture"],
      totalProducts: 156,
      joinedDate: "2018-07-22",
    },
    {
      id: 3,
      name: "Classic Interiors",
      description: "Traditional and heritage-inspired interior design services",
      location: "Delhi, India",
      rating: 4.9,
      projects: 312,
      email: "contact@classicinteriors.co.in",
      phone: "+91 76543 21098",
      avatar:
        "https://readdy.ai/api/search-image?query=classic%20traditional%20interior%20design%20company%20logo%20with%20heritage%20elements%20and%20elegant%20styling&width=100&height=100&seq=3&orientation=squarish",
      categories: ["Dining Room", "Wall Decor", "Accessories"],
      totalProducts: 203,
      joinedDate: "2012-11-08",
    },
    {
      id: 4,
      name: "Minimal Studio",
      description:
        "Minimalist design philosophy for clean and functional spaces",
      location: "Pune, India",
      rating: 4.7,
      projects: 156,
      email: "info@minimalstudio.in",
      phone: "+91 65432 10987",
      avatar:
        "https://readdy.ai/api/search-image?query=minimalist%20interior%20design%20studio%20logo%20with%20clean%20lines%20and%20simple%20typography&width=100&height=100&seq=4&orientation=squarish",
      categories: ["Storage Solutions", "Color Schemes"],
      totalProducts: 134,
      joinedDate: "2020-01-12",
    },
  ];

  const filteredVendors = vendors.filter(
    (vendor) =>
      vendor.name.toLowerCase().includes(searchVendor.toLowerCase()) ||
      vendor.location.toLowerCase().includes(searchVendor.toLowerCase()) ||
      vendor.description.toLowerCase().includes(searchVendor.toLowerCase())
  );

  const handleAddProduct = (vendor) => {
    setSelectedVendor(vendor);
    setIsDialogOpen(true);
  };

  const handleSubmitProduct = () => {
    console.log("Adding product to vendor:", selectedVendor.name);
    console.log("Product data:", productData);

    // Reset form
    setProductData({
      title: "",
      description: "",
      category: "",
      style: "",
      priceRange: "",
      dimensions: "",
      features: [],
      images: [],
      rating: 0,
      isActive: true,
    });
    setIsDialogOpen(false);
  };

  const handleFeatureToggle = (feature) => {
    if (productData.features.includes(feature)) {
      setProductData({
        ...productData,
        features: productData.features.filter((f) => f !== feature),
      });
    } else {
      setProductData({
        ...productData,
        features: [...productData.features, feature],
      });
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    setProductData({
      ...productData,
      images: [...productData.images, ...files],
    });
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      {/* <div className="flex items-center space-x-2 text-sm text-gray-600">
				<span>Admin</span>
				<span>/</span>
				<span className="text-gray-900 font-medium">Add Product</span>
			</div> */}

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Add Product to Vendor
        </h1>
        <p className="text-gray-600 mt-1">
          Select a vendor and add a new interior design product to their
          portfolio.
        </p>
      </div>

      {/* Search Vendors */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Search className="w-5 h-5" />
            <span>Search Vendors</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search by vendor name, location, or description..."
              value={searchVendor}
              onChange={(e) => setSearchVendor(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Vendors List */}
      <div className="grid gap-6">
        {filteredVendors.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-gray-500">
                No vendors found matching your search.
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredVendors.map((vendor) => (
            <Card key={vendor.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <Avatar className="w-16 h-16">
                      <img
                        src={vendor.avatar}
                        alt={vendor.name}
                        className="w-full h-full object-cover"
                      />
                    </Avatar>

                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {vendor.name}
                          </h3>
                          <p className="text-gray-600 mt-1">
                            {vendor.description}
                          </p>

                          <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500">
                            <div className="flex items-center space-x-1">
                              <MapPin className="w-4 h-4" />
                              <span>{vendor.location}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Star className="w-4 h-4 text-yellow-500 fill-current" />
                              <span>{vendor.rating}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Package className="w-4 h-4" />
                              <span>{vendor.totalProducts} Products</span>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 mt-3">
                            <span className="text-sm text-gray-600">
                              Specializes in:
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {vendor.categories.map((category) => (
                                <Badge
                                  key={category}
                                  variant="secondary"
                                  className="text-xs"
                                >
                                  {category}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Button onClick={() => handleAddProduct(vendor)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Product
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Add Product Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Product to {selectedVendor?.name}</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="productTitle">Product Title *</Label>
                <Input
                  id="productTitle"
                  placeholder="Enter product title"
                  value={productData.title}
                  onChange={(e) =>
                    setProductData({ ...productData, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={productData.category}
                  onValueChange={(value) =>
                    setProductData({ ...productData, category: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="style">Design Style *</Label>
                <Select
                  value={productData.style}
                  onValueChange={(value) =>
                    setProductData({ ...productData, style: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select design style" />
                  </SelectTrigger>
                  <SelectContent>
                    {designStyles.map((style) => (
                      <SelectItem key={style} value={style}>
                        {style}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priceRange">Price Range</Label>
                <Input
                  id="priceRange"
                  placeholder="e.g., $8,000 - $12,000"
                  value={productData.priceRange}
                  onChange={(e) =>
                    setProductData({
                      ...productData,
                      priceRange: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dimensions">Dimensions</Label>
              <Input
                id="dimensions"
                placeholder="e.g., 15' x 18'"
                value={productData.dimensions}
                onChange={(e) =>
                  setProductData({ ...productData, dimensions: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Enter detailed product description..."
                rows={4}
                value={productData.description}
                onChange={(e) =>
                  setProductData({
                    ...productData,
                    description: e.target.value,
                  })
                }
              />
            </div>

            <div className="space-y-3">
              <Label>Features</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {featureOptions.map((feature) => (
                  <div key={feature} className="flex items-center space-x-2">
                    <Checkbox
                      id={feature}
                      checked={productData.features.includes(feature)}
                      onCheckedChange={() => handleFeatureToggle(feature)}
                    />
                    <Label htmlFor={feature} className="text-sm">
                      {feature}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="images">Product Images</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">
                  Click to upload or drag and drop
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  PNG, JPG, GIF up to 10MB each
                </p>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                  id="imageUpload"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="mt-4"
                  onClick={() => document.getElementById("imageUpload").click()}
                >
                  Choose Files
                </Button>
                {productData.images.length > 0 && (
                  <p className="text-sm text-green-600 mt-2">
                    Selected: {productData.images.length} file(s)
                  </p>
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmitProduct}>Add Product</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddProduct;
