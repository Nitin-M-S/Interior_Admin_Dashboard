import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  CheckCircle,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  Star,
  Upload,
} from "lucide-react";
import React, { useState } from "react";
import { useAdmin } from "../context/AdminContext";

const AddCategory = () => {
  const { vendors } = useAdmin();
  const [searchVendor, setSearchVendor] = useState("");
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [categoryData, setCategoryData] = useState({
    name: "",
    description: "",
    parentCategory: "",
    image: null,
    isActive: true,
  });

  // Interior Design Categories
  const interiorCategories = [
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
    "Lighting",
    "Flooring",
    "Wall Decor",
    "Furniture",
    "Curtains & Blinds",
    "Storage Solutions",
    "Ceiling Design",
    "Color Schemes",
    "Accessories",
  ];

  const filteredVendors = vendors.filter(
    (vendor) =>
      vendor.name.toLowerCase().includes(searchVendor.toLowerCase()) ||
      vendor.location.toLowerCase().includes(searchVendor.toLowerCase()) ||
      vendor.description.toLowerCase().includes(searchVendor.toLowerCase())
  );

  const handleAddCategory = (vendor) => {
    setSelectedVendor(vendor);
    setIsDialogOpen(true);
  };

  const handleSubmitCategory = () => {
    if (!categoryData.name.trim()) {
      alert("Please enter a category name");
      return;
    }

    // const newCategory = addCategoryToVendor(selectedVendor.id, categoryData);

    // Show success message
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);

    // Reset form
    setCategoryData({
      name: "",
      description: "",
      parentCategory: "",
      image: null,
      isActive: true,
    });
    setIsDialogOpen(false);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCategoryData({ ...categoryData, image: file });
    }
  };

  return (
    <div className="space-y-6">
      {/* Success Message */}
      {showSuccess && (
        <div className="fixed top-4 right-4 bg-green-50 border border-green-200 rounded-lg p-4 z-50">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="text-green-800 font-medium">
              Category added successfully!
            </span>
          </div>
        </div>
      )}

      {/* Breadcrumb */}
      {/* <div className="flex items-center space-x-2 text-sm text-gray-600">
				<span>Admin</span>
				<span>/</span>
				<span className="text-gray-900 font-medium">Add Category</span>
			</div> */}

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Add Category to Vendor
        </h1>
        <p className="text-gray-600 mt-1">
          Select a vendor and add a new interior design category to their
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
                              <span>{vendor.totalProjects} Projects</span>
                            </div>
                          </div>

                          <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                            <div className="flex items-center space-x-1">
                              <Mail className="w-4 h-4" />
                              <span>{vendor.email}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Phone className="w-4 h-4" />
                              <span>{vendor.phone}</span>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 mt-3">
                            <span className="text-sm text-gray-600">
                              Current Categories ({vendor.totalCategories}):
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {vendor.categories.slice(0, 3).map((category) => (
                                <Badge
                                  key={category.id}
                                  variant="secondary"
                                  className="text-xs"
                                >
                                  {category.name}
                                </Badge>
                              ))}
                              {vendor.categories.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{vendor.categories.length - 3} more
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Button onClick={() => handleAddCategory(vendor)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Category
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Add Category Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Category to {selectedVendor?.name}</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="categoryName">Category Name *</Label>
                <Input
                  id="categoryName"
                  placeholder="Enter category name"
                  value={categoryData.name}
                  onChange={(e) =>
                    setCategoryData({ ...categoryData, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="parentCategory">Parent Category</Label>
                <Select
                  value={categoryData.parentCategory}
                  onValueChange={(value) =>
                    setCategoryData({ ...categoryData, parentCategory: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select parent category" />
                  </SelectTrigger>
                  <SelectContent>
                    {interiorCategories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Enter category description..."
                rows={4}
                value={categoryData.description}
                onChange={(e) =>
                  setCategoryData({
                    ...categoryData,
                    description: e.target.value,
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Category Image</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">
                  Click to upload or drag and drop
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  PNG, JPG, GIF up to 10MB
                </p>
                <input
                  type="file"
                  accept="image/*"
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
                  Choose File
                </Button>
                {categoryData.image && (
                  <p className="text-sm text-green-600 mt-2">
                    Selected: {categoryData.image.name}
                  </p>
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmitCategory}>Add Category</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddCategory;
