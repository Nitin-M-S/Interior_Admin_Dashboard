import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
    AlertCircle,
    Calendar,
    CheckCircle,
    DollarSign,
    Edit,
    Eye,
    Filter,
    Image as ImageIcon,
    Package,
    Plus,
    RefreshCw,
    Search,
    Tag,
    Trash2,
    Upload,
    Users,
    X,
} from 'lucide-react';
import React, { useEffect, useMemo, useState, useRef } from 'react';
import { useSelector } from 'react-redux';
import {
    useAdminCreateProductMutation,
    useAdminDeleteProductMutation,
    useAdminGetAllProductsQuery,
    useAdminGetCategoriesWithVendorQuery,
    useAdminUpdateProductMutation,
    useGetAllTagsQuery,
    useGetAllVendorsQuery,
} from '../store/api';

const AdminProductManagement = () => {

    const galleryInputRef = useRef(null);

    const { isAuthenticated, admin } = useSelector((state) => state.auth);
    // FRONTEND-ONLY: Store all products and do filtering locally
    const [allProducts, setAllProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [vendorProductCounts, setVendorProductCounts] = useState({});
    const [categoryProductCounts, setCategoryProductCounts] = useState({});
    // Filter states
    const [searchProduct, setSearchProduct] = useState('');
    const [filterVendor, setFilterVendor] = useState('all');
    const [filterCategory, setFilterCategory] = useState('all');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    // Dialog states
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [viewingProduct, setViewingProduct] = useState(null);
    const [notification, setNotification] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [thumbnailImage, setThumbnailImage] = useState(null);
    // Gallery states
    const [galleryFiles, setGalleryFiles] = useState([]);
    const [removedExistingIds, setRemovedExistingIds] = useState([]);
    const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);

    // Build a normalized media list for the view modal
    const deriveMediaList = (prod) => {
        if (!prod) return [];
        // Use thumbnail and gallery data to build a single list
        const mediaList = [];
        if (prod.thumbnailImage?.url) {
            mediaList.push({
                type: 'image',
                url: prod.thumbnailImage.url,
            });
        }
        if (Array.isArray(prod.gallery) && prod.gallery.length > 0) {
            prod.gallery.forEach((g) => {
                if (g.url) {
                    mediaList.push({
                        type: g.type || (g.url.match(/\.(mp4|webm|ogg)$/i) ? 'video' : 'image'),
                        url: g.url,
                    });
                }
            });
        }
        return mediaList;
    };

    // Form data
    const [productData, setProductData] = useState({
        name: '',
        vendorId: '',
        category: '',
        shortDescription: '',
        fullDescription: '',
        priceRange: { min: '', max: '', currency: 'INR' },
        consultationFee: '',
        features: [''],
        tags: [],
        status: 'active',
        customizablePackages: false,
        thumbnailImage: '',
        gallery: [],
    });

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchProduct);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchProduct]);

    // Reset selected media index when view modal closes
    useEffect(() => {
        if (!isViewModalOpen) {
            setSelectedMediaIndex(0);
        }
    }, [isViewModalOpen]);

    // FRONTEND-ONLY: Load ALL products at once
    const {
        data: productsRes,
        refetch: refetchProducts,
        isLoading: productsLoading,
        error: productsError,
    } = useAdminGetAllProductsQuery({
        page: 1,
        limit: 1000,
    });

    const { data: vendorsRes, isLoading: vendorsLoading } =
        useGetAllVendorsQuery();
    const { data: categoriesRes } = useAdminGetCategoriesWithVendorQuery();

    // Fetch all tags
    const { data: tagsRes, isLoading: tagsLoading } = useGetAllTagsQuery();

    // Mutations
    const [createProduct] = useAdminCreateProductMutation();
    const [updateProduct] = useAdminUpdateProductMutation();
    const [deleteProduct] = useAdminDeleteProductMutation();

    // Process data
    const vendors = useMemo(() => {
        if (vendorsRes?.data?.vendors) return vendorsRes.data.vendors;
        if (vendorsRes?.vendors) return vendorsRes.vendors;
        if (vendorsRes?.data && Array.isArray(vendorsRes.data))
            return vendorsRes.data;
        if (Array.isArray(vendorsRes)) return vendorsRes;
        return [];
    }, [vendorsRes]);

    const categories = useMemo(() => categoriesRes?.data || [], [categoriesRes]);

    const filterCategories = useMemo(
        () => categories.filter((cat) => cat.categoryType === 'platform'),
        [categories]
    );

    const availableTags = useMemo(() => {
        if (tagsRes?.data?.tags) {
            return tagsRes.data.tags.map((tag) => ({
                name: tag.name,
                productCount: tag.productCount || 0,
                vendorCount: tag.vendorCount || 0,
            }));
        }
        return [];
    }, [tagsRes]);

    const platformCategoryTitles = useMemo(
        () => filterCategories.map((cat) => cat.title),
        [filterCategories]
    );

    const calculateVendorCounts = useMemo(() => {
        const counts = {};
        vendors.forEach((vendor) => {
            counts[vendor._id] = { name: vendor.name, count: 0 };
        });
        allProducts.forEach((product) => {
            if (platformCategoryTitles.includes(product.category)) {
                if (product.vendorId && counts[product.vendorId]) {
                    counts[product.vendorId].count++;
                } else if (product.vendorName) {
                    const vendor = vendors.find((v) => v.name === product.vendorName);
                    if (vendor && counts[vendor._id]) {
                        counts[vendor._id].count++;
                    }
                }
            }
        });
        return counts;
    }, [allProducts, vendors, platformCategoryTitles]);

    const calculateCategoryCounts = useMemo(() => {
        const counts = {};
        filterCategories.forEach((category) => {
            counts[category.title] = { name: category.title, count: 0 };
        });
        allProducts.forEach((product) => {
            if (product.category && counts[product.category]) {
                counts[product.category].count++;
            }
        });
        return counts;
    }, [allProducts, filterCategories]);

    useEffect(() => {
        let filtered = allProducts.filter((product) =>
            platformCategoryTitles.includes(product.category)
        );

        if (debouncedSearch.trim()) {
            const searchLower = debouncedSearch.toLowerCase();
            filtered = filtered.filter(
                (product) =>
                    product.name.toLowerCase().includes(searchLower) ||
                    product.shortDescription?.toLowerCase().includes(searchLower) ||
                    product.category.toLowerCase().includes(searchLower) ||
                    product.vendorName?.toLowerCase().includes(searchLower)
            );
        }

        if (filterVendor !== 'all') {
            filtered = filtered.filter((product) => {
                if (product.vendorId === filterVendor) return true;
                const selectedVendor = vendors.find((v) => v._id === filterVendor);
                return selectedVendor && product.vendorName === selectedVendor.name;
            });
        }

        if (filterCategory !== 'all') {
            filtered = filtered.filter(
                (product) => product.category === filterCategory
            );
        }
        setFilteredProducts(filtered);
    }, [allProducts, debouncedSearch, filterVendor, filterCategory, vendors, platformCategoryTitles]);

    useEffect(() => {
        if (productsRes?.data) {
            const products = productsRes.data.products || [];
            setAllProducts(products);
        }
    }, [productsRes]);

    useEffect(() => {
        setVendorProductCounts(calculateVendorCounts);
        setCategoryProductCounts(calculateCategoryCounts);
    }, [calculateVendorCounts, calculateCategoryCounts]);

    const getVendorName = (product) => {
        if (product.vendorName) return product.vendorName;
        if (product.vendorId && vendors.length > 0) {
            const vendor = vendors.find((v) => v._id === product.vendorId);
            if (vendor) return vendor.name;
        }
        return 'Unknown Vendor';
    };

    const handleFilterChange = (filterType, value) => {
        switch (filterType) {
            case 'vendor':
                setFilterVendor(value);
                break;
            case 'category':
                setFilterCategory(value);
                break;
            case 'search':
                setSearchProduct(value);
                break;
        }
    };

    const clearFilters = () => {
        setSearchProduct('');
        setFilterVendor('all');
        setFilterCategory('all');
    };

    const addNotification = (notif) => {
        setNotification(notif);
        setTimeout(() => setNotification(null), notif.duration || 3000);
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                addNotification({
                    type: 'error',
                    message: 'Image file too large. Maximum size is 5MB.',
                    duration: 5000,
                });
                return;
            }
            if (!file.type.startsWith('image/')) {
                addNotification({
                    type: 'error',
                    message: 'Please select a valid image file.',
                    duration: 5000,
                });
                return;
            }
            setThumbnailImage(file);
            const reader = new FileReader();
            reader.onload = (e) => setImagePreview(e.target.result);
            reader.readAsDataURL(file);
        }
    };

    const handleInputChange = (field, value) => {
        if (field.includes('.')) {
            const [parent, child] = field.split('.');
            setProductData((prev) => ({
                ...prev,
                [parent]: { ...prev[parent], [child]: value },
            }));
        } else {
            setProductData((prev) => ({ ...prev, [field]: value }));
        }
    };

    const handleArrayChange = (field, index, value) => {
        setProductData((prev) => ({
            ...prev,
            [field]: prev[field].map((item, i) => (i === index ? value : item)),
        }));
    };

    const addArrayItem = (field) => {
        setProductData((prev) => ({
            ...prev,
            [field]: [...prev[field], ''],
        }));
    };

    const removeArrayItem = (field, index) => {
        if (productData[field].length > 1) {
            setProductData((prev) => ({
                ...prev,
                [field]: prev[field].filter((_, i) => i !== index),
            }));
        }
    };

    const handleTagToggle = (tagName) => {
        setProductData((prev) => ({
            ...prev,
            tags: prev.tags.includes(tagName) ? prev.tags.filter((t) => t !== tagName) : [...prev.tags, tagName],
        }));
    };

    const validateForm = () => {
        if (!productData.name.trim()) {
            addNotification({ type: 'error', message: 'Product name is required', duration: 5000 });
            return false;
        }
        if (!productData.vendorId) {
            addNotification({ type: 'error', message: 'Vendor selection is required', duration: 5000 });
            return false;
        }
        if (!productData.category) {
            addNotification({ type: 'error', message: 'Category selection is required', duration: 5000 });
            return false;
        }
        if (productData.priceRange.min && productData.priceRange.max) {
            if (parseFloat(productData.priceRange.min) > parseFloat(productData.priceRange.max)) {
                addNotification({ type: 'error', message: 'Minimum price cannot be greater than maximum price', duration: 5000 });
                return false;
            }
        }
        return true;
    };

    const handleProductSubmit = async () => {
        if (!validateForm()) return;

        try {
            const productDataPayload = {
                name: productData.name.trim(),
                vendorId: productData.vendorId,
                category: productData.category,
                shortDescription: productData.shortDescription.trim(),
                fullDescription: productData.fullDescription.trim(),
                priceRange: {
                    min: productData.priceRange.min,
                    max: productData.priceRange.max,
                    currency: productData.priceRange.currency || "INR"
                },
                consultationFee: productData.consultationFee || 0,
                features: productData.features.filter((item) => item.trim()),
                tags: productData.tags.filter((item) => item.trim()),
                customizablePackages: productData.customizablePackages,
                status: productData.status || 'active'
            };

            const filesForUpload = galleryFiles.filter(item => !item.existing && item.file).map(item => item.file);

            if (isEditMode && editingProduct) {
                await updateProduct({
                    productId: editingProduct._id,
                    productData: productDataPayload,
                    images: {
                        thumbnail: thumbnailImage || undefined,
                        gallery: filesForUpload,
                        removeImages: removedExistingIds,
                    },
                }).unwrap();

                addNotification({ type: 'success', message: 'Product updated successfully!', duration: 3000 });
            } else {
                await createProduct({
                    productData: productDataPayload,
                    images: {
                        thumbnail: thumbnailImage,
                        gallery: filesForUpload,
                    },
                }).unwrap();

                addNotification({ type: 'success', message: 'Product created successfully!', duration: 3000 });
            }

            resetForm();
            setIsDialogOpen(false);
            setTimeout(() => refetchProducts(), 500);

        } catch (error) {
            console.error('❌ Product submit error:', error);
            let errorMessages = 'Failed to save product. Please try again.';
            if (error.data?.errors) {
                if (Array.isArray(error.data.errors) && typeof error.data.errors[0] !== 'string') {
                    errorMessages = error.data.errors.map((err) => `${err.field || err.path || err.param || 'Unknown field'}: ${err.message || err.msg || 'Unknown error'}`).join('\n');
                } else if (Array.isArray(error.data.errors)) {
                    errorMessages = error.data.errors.join('\n');
                } else {
                    errorMessages = 'Validation failed';
                }
            } else if (error.data?.validationDetails) {
                errorMessages = error.data.validationDetails.map((err) => `${err.field || err.path || err.param || 'Unknown field'}: ${err.message || err.msg || 'Unknown error'}`).join('\n');
            } else {
                errorMessages = error.data?.message || errorMessages;
            }
            addNotification({ type: 'error', message: `Validation errors:\n${errorMessages}`, duration: 5000 });
        }
    };

    const handleDeleteProduct = async (productId) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            await deleteProduct(productId).unwrap();
            addNotification({ type: 'success', message: 'Product deleted successfully', duration: 3000 });
            refetchProducts();
        } catch (error) {
            addNotification({ type: 'error', message: error.data?.message || 'Failed to delete product', duration: 5000 });
        }
    };

    const handleEditProduct = (product) => {
        setEditingProduct(product);
        setIsEditMode(true);
        setProductData({
            name: product.name || '',
            vendorId: product.vendorId || '',
            category: product.category || '',
            shortDescription: product.shortDescription || '',
            fullDescription: product.fullDescription || '',
            priceRange: product.priceRange || { min: '', max: '', currency: 'INR' },
            consultationFee: product.consultationFee?.toString() || '',
            features: product.features && product.features.length > 0 ? product.features : [''],
            tags: product.tags || [],
            status: product.status || 'active',
            customizablePackages: product.customizablePackages || false,
        });

        // Set thumbnail image preview
        setImagePreview(product.thumbnailImage?.url || null);
        setThumbnailImage(null);

        // Populate gallery files with existing items and set flags
        const existingGallery = (Array.isArray(product.gallery) && product.gallery.length > 0) ? product.gallery : [];
        const seededGallery = existingGallery.map(g => ({
            existing: true,
            id: g.public_id || g.url,
            type: g.type || (g.url?.match(/\.(mp4|webm|ogg)$/i) ? 'video' : 'image'),
            url: g.url,
            file: null,
        }));
        setGalleryFiles(seededGallery);
        setRemovedExistingIds([]);

        setIsDialogOpen(true);
    };

    const handleViewProduct = (product) => {
        setViewingProduct(product);
        setIsViewModalOpen(true);
    };

    const resetForm = () => {
        setProductData({
            name: '', vendorId: '', category: '', shortDescription: '', fullDescription: '',
            priceRange: { min: '', max: '', currency: 'INR' },
            consultationFee: '', features: [''], thumbnailImage: '', gallery: [], tags: [], status: 'active', customizablePackages: false,
        });
        setThumbnailImage(null);
        setImagePreview(null);
        setGalleryFiles([]);
        setRemovedExistingIds([]);
        setIsEditMode(false);
        setEditingProduct(null);
    };

    const formatCurrency = (amount) => {
        if (!amount) return '₹0';
        return new Intl.NumberFormat('en-IN', {
            style: 'currency', currency: 'INR', minimumFractionDigits: 0,
        }).format(amount);
    };

    const platformCategoryProductsCount = useMemo(() => {
        return allProducts.filter((product) =>
            platformCategoryTitles.includes(product.category)
        ).length;
    }, [allProducts, platformCategoryTitles]);

    if (!isAuthenticated || !admin) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <CardTitle className="text-center text-red-600">
                            Access Denied
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-center text-gray-600">
                            Please log in as an admin to access this page
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (productsLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
                    <p>Loading platform category products...</p>
                </div>
            </div>
        );
    }

    const handleGalleryUpload = (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;
        if (galleryFiles.length + files.length > 10) {
            addNotification({ type: 'error', message: 'Maximum 10 gallery items allowed.' });
            return;
        }
        for (let file of files) {
            if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
                addNotification({ type: 'error', message: 'Please select only image or video files for gallery.', duration: 5000 });
                return;
            }
            if (file.size > 100 * 1024 * 1024) {
                addNotification({ type: 'error', message: 'Each gallery item must be under 100MB.', duration: 5000 });
                return;
            }
        }
        const newGalleryItems = files.map((file) => ({
            file,
            type: file.type.startsWith('image/') ? 'image' : 'video',
            url: URL.createObjectURL(file),
            existing: false, // Flag new files
        }));
        setGalleryFiles((prev) => [...prev, ...newGalleryItems]);
    };

    const removeGalleryItem = (index) => {
        setGalleryFiles((prev) => {
            const item = prev[index];
            if (item?.existing && item.id) {
                setRemovedExistingIds((ids) => [...ids, item.id]);
            }
            return prev.filter((_, i) => i !== index);
        });
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Platform Products Management</h1>
                    <p className="text-gray-600">
                        Manage products in platform categories ({platformCategoryProductsCount} platform category products of {allProducts.length} total)
                    </p>
                </div>
                <Button onClick={() => setIsDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Product
                </Button>
            </div>

            {/* Error Display */}
            {productsError && (
                <div className="p-4 rounded-md border-l-4 bg-red-50 border-red-400 text-red-700">
                    <div className="flex items-center">
                        <AlertCircle className="h-5 w-5 mr-3" />
                        Error loading products: {productsError.message || 'Unknown error'}
                    </div>
                </div>
            )}

            {/* Notification */}
            {notification && (
                <div className={`p-4 rounded-md border-l-4 ${notification.type === 'success' ? 'bg-green-50 border-green-400 text-green-700' : 'bg-red-50 border-red-400 text-red-700'}`}>
                    <div className="flex items-center">
                        {notification.type === 'success' ? (<CheckCircle className="h-5 w-5 mr-3" />) : (<AlertCircle className="h-5 w-5 mr-3" />)}
                        {notification.message}
                    </div>
                </div>
            )}

            {/* Stats Cards for platform category products */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="text-2xl font-bold text-blue-600">
                            {platformCategoryProductsCount}
                        </div>
                        <p className="text-sm text-gray-600">Platform Category Products</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="text-2xl font-bold text-green-600">
                            {filteredProducts.length}
                        </div>
                        <p className="text-sm text-gray-600">Filtered Results</p>
                    </CardContent>
                </Card>
            </div>

            {/* Search and Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Filter className="h-5 w-5" />
                        Search & Filters
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {/* Search */}
                        <div className="relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search products..."
                                value={searchProduct}
                                onChange={(e) => handleFilterChange('search', e.target.value)}
                                className="pl-10"
                            />
                        </div>

                        {/* Vendor Filter with Product Counts */}
                        <div>
                            <Select
                                value={filterVendor}
                                onValueChange={(value) => handleFilterChange('vendor', value)}
                                disabled={vendorsLoading}>
                                <SelectTrigger className={filterVendor !== 'all' ? 'border-blue-500 bg-blue-50' : ''}>
                                    <SelectValue placeholder={vendorsLoading ? 'Loading vendors...' : 'Filter by vendor'} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        <div className="flex items-center gap-2">
                                            <Users className="h-4 w-4" />
                                            All Vendors ({platformCategoryProductsCount} products)
                                        </div>
                                    </SelectItem>
                                    {vendors.map((vendor) => (
                                        <SelectItem key={vendor._id} value={vendor._id}>
                                            <div className="flex items-center gap-2 justify-between w-full">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                                    {vendor.name}
                                                </div>
                                                <span className="ml-auto text-xs text-gray-500">
                                                    ({vendorProductCounts[vendor._id]?.count || 0} products)
                                                </span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {filterVendor !== 'all' && (
                                <p className="text-xs text-blue-600 mt-1">
                                    Showing {filteredProducts.length} platform category products from: {vendorProductCounts[filterVendor]?.name}
                                </p>
                            )}
                        </div>

                        {/* Category Filter with Product Counts */}
                        <div>
                            <Select
                                value={filterCategory}
                                onValueChange={(value) => handleFilterChange('category', value)}>
                                <SelectTrigger className={filterCategory !== 'all' ? 'border-green-500 bg-green-50' : ''}>
                                    <SelectValue placeholder="Filter by platform category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        <div className="flex items-center gap-2">
                                            <Tag className="h-4 w-4" />
                                            All Platform Categories ({platformCategoryProductsCount} products)
                                        </div>
                                    </SelectItem>
                                    {filterCategories.map((category) => (
                                        <SelectItem key={category._id} value={category.title}>
                                            <div className="flex items-center gap-2 justify-between w-full">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                                    {category.title}
                                                </div>
                                                <span className="ml-auto text-xs text-gray-500">
                                                    ({categoryProductCounts[category.title]?.count || 0} products)
                                                </span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {filterCategory !== 'all' && (
                                <p className="text-xs text-green-600 mt-1">
                                    Showing {filteredProducts.length} products in: {filterCategory}
                                </p>
                            )}
                        </div>

                        {/* Clear Filters */}
                        <Button variant="outline" onClick={clearFilters} className="w-full">
                            <X className="h-4 w-4 mr-2" />
                            Clear Filters
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Products List */}
            <Card>
                <CardHeader>
                    <CardTitle>
                        Platform Category Products ({filteredProducts.length} of {platformCategoryProductsCount})
                        {filterVendor !== 'all' && (
                            <span className="text-sm font-normal text-blue-600 ml-2">
                                - {vendorProductCounts[filterVendor]?.name} ({vendorProductCounts[filterVendor]?.count} total)
                            </span>
                        )}
                        {filterCategory !== 'all' && (
                            <span className="text-sm font-normal text-green-600 ml-2">
                                - {filterCategory} ({categoryProductCounts[filterCategory]?.count} total)
                            </span>
                        )}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {filteredProducts.length === 0 ? (
                        <div className="text-center py-8">
                            <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                                No platform category products found
                            </h3>
                            <p className="text-gray-500">
                                {filterVendor !== 'all'
                                    ? `No platform category products found for vendor: ${vendorProductCounts[filterVendor]?.name || 'Selected vendor'}`
                                    : filterCategory !== 'all'
                                        ? `No products found in platform category: ${filterCategory}`
                                        : searchProduct
                                            ? 'Try adjusting your search criteria'
                                            : 'No products in platform categories have been created yet'}
                            </p>
                            {(filterVendor !== 'all' || filterCategory !== 'all') && (
                                <Button variant="outline" onClick={clearFilters} className="mt-2">
                                    Clear all filters
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredProducts.map((product) => (
                                <div
                                    key={product._id}
                                    className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                                    <div className="flex gap-4">
                                        <div className="w-20 h-20 flex-shrink-0">
                                            {product.thumbnailImage ? (
                                                <img
                                                    src={product.thumbnailImage.url}
                                                    alt={product.name}
                                                    className="w-full h-full object-cover rounded-lg border"
                                                    onError={(e) => {
                                                        e.target.style.display = 'none';
                                                    }}
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-gray-200 rounded-lg flex items-center justify-center">
                                                    <ImageIcon className="h-8 w-8 text-gray-400" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                                                        <Users className="h-3 w-3 text-blue-600" />
                                                    </div>
                                                    <div>
                                                        <span className="font-bold text-blue-700 text-xs">VENDOR</span>
                                                        <p className="font-semibold text-gray-900 text-sm">{getVendorName(product)}</p>
                                                    </div>
                                                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                                        Platform Category
                                                    </Badge>
                                                </div>
                                            </div>
                                            <div className="flex justify-between items-start">
                                                <div className="flex-1">
                                                    <h3 className="font-medium text-lg mb-1">{product.name}</h3>
                                                    <p className="text-gray-600 mb-2">{product.shortDescription}</p>
                                                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-500">
                                                        <div className="flex items-center gap-1">
                                                            <Tag className="h-4 w-4" />
                                                            <span>{product.category}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <span>{formatCurrency(product.priceRange?.min)} - {formatCurrency(product.priceRange?.max)}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <Calendar className="h-4 w-4" />
                                                            <span>{new Date(product.createdAt).toLocaleDateString()}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <Package className="h-4 w-4" />
                                                            <span>Rating: {product.rating || 'N/A'}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 ml-4">
                                                    <Button variant="outline" size="sm" onClick={() => handleViewProduct(product)}>
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="outline" size="sm" onClick={() => handleEditProduct(product)}>
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="outline" size="sm" onClick={() => handleDeleteProduct(product._id)} className="text-red-600 hover:text-red-700">
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Create/Edit Product Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{isEditMode ? 'Edit Product' : 'Add New Product'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-6">
                        {/* Basic Information */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="name">Product Name *</Label>
                                <Input
                                    id="name"
                                    value={productData.name}
                                    onChange={(e) => handleInputChange('name', e.target.value)}
                                    placeholder="Enter product name"
                                />
                            </div>
                            <div>
                                <Label htmlFor="vendor">Vendor *</Label>
                                <Select
                                    value={productData.vendorId}
                                    onValueChange={(value) => handleInputChange('vendorId', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select vendor" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {vendors.map((vendor) => (
                                            <SelectItem key={vendor._id} value={vendor._id}>
                                                {vendor.name} ({vendorProductCounts[vendor._id]?.count || 0} platform products)
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="category">Platform Category *</Label>
                                <Select
                                    value={productData.category}
                                    onValueChange={(value) => handleInputChange('category', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select platform category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {filterCategories.map((category) => (
                                            <SelectItem key={category._id} value={category.title}>
                                                {category.title} ({categoryProductCounts[category.title]?.count || 0} products)
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="status">Status</Label>
                                <Select
                                    value={productData.status}
                                    onValueChange={(value) => handleInputChange('status', value)}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="inactive">Inactive</SelectItem>
                                        <SelectItem value="draft">Draft</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Descriptions */}
                        <div>
                            <Label htmlFor="shortDescription">Short Description</Label>
                            <Textarea
                                id="shortDescription"
                                value={productData.shortDescription}
                                onChange={(e) => handleInputChange('shortDescription', e.target.value)}
                                placeholder="Brief description of the product"
                                rows={2}
                            />
                        </div>
                        <div>
                            <Label htmlFor="fullDescription">Full Description</Label>
                            <Textarea
                                id="fullDescription"
                                value={productData.fullDescription}
                                onChange={(e) => handleInputChange('fullDescription', e.target.value)}
                                placeholder="Detailed description of the product"
                                rows={4}
                            />
                        </div>

                        {/* Price Range */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="minPrice">Min Price (₹)</Label>
                                <Input
                                    id="minPrice"
                                    type="number"
                                    value={productData.priceRange.min}
                                    onChange={(e) => handleInputChange('priceRange.min', e.target.value)}
                                    placeholder="0"
                                />
                            </div>
                            <div>
                                <Label htmlFor="maxPrice">Max Price (₹)</Label>
                                <Input
                                    id="maxPrice"
                                    type="number"
                                    value={productData.priceRange.max}
                                    onChange={(e) => handleInputChange('priceRange.max', e.target.value)}
                                    placeholder="0"
                                />
                            </div>
                            <div>
                                <Label htmlFor="consultationFee">Consultation Fee (₹)</Label>
                                <Input
                                    id="consultationFee"
                                    type="number"
                                    value={productData.consultationFee}
                                    onChange={(e) => handleInputChange('consultationFee', e.target.value)}
                                    placeholder="0"
                                />
                            </div>
                        </div>

                        {/* Features */}
                        <div>
                            <Label>Features</Label>
                            {productData.features.map((feature, index) => (
                                <div key={index} className="flex gap-2 mb-2">
                                    <Input
                                        value={feature}
                                        onChange={(e) => handleArrayChange('features', index, e.target.value)}
                                        placeholder="Enter feature"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => removeArrayItem('features', index)}
                                        disabled={productData.features.length === 1}>
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                            <Button type="button" variant="outline" size="sm" onClick={() => addArrayItem('features')}>
                                <Plus className="h-4 w-4 mr-2" />
                                Add Feature
                            </Button>
                        </div>

                        {/* Tags Selection */}
                        <div>
                            <Label>
                                Tags {tagsLoading && (<span className="text-sm text-gray-500">(Loading...)</span>)}
                                <span className="text-sm text-gray-500 ml-2">({productData.tags.length} selected)</span>
                            </Label>
                            <div className="border rounded-lg p-4 max-h-48 overflow-y-auto">
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                    {availableTags.map((tag) => (
                                        <div key={tag.name} className="flex items-center space-x-2">
                                            <Checkbox
                                                id={`tag-${tag.name}`}
                                                checked={productData.tags.includes(tag.name)}
                                                onCheckedChange={() => handleTagToggle(tag.name)}
                                            />
                                            <Label htmlFor={`tag-${tag.name}`} className="text-sm cursor-pointer flex-1">
                                                {tag.name}
                                                <span className="text-xs text-gray-500 ml-1">({tag.productCount})</span>
                                            </Label>
                                        </div>
                                    ))}
                                </div>
                                {availableTags.length === 0 && !tagsLoading && (
                                    <p className="text-gray-500 text-sm">No tags available</p>
                                )}
                            </div>
                            {productData.tags.length > 0 && (
                                <div className="mt-2">
                                    <p className="text-sm text-gray-600 mb-2">Selected tags:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {productData.tags.map((tag) => (
                                            <Badge key={tag} variant="secondary" className="cursor-pointer" onClick={() => handleTagToggle(tag)}>
                                                {tag} <X className="h-3 w-3 ml-1" />
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Thumbnail Image Upload */}
                        <div>
                            <Label>Product Image</Label>
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                                <div className="text-center">
                                    {imagePreview ? (
                                        <div className="relative">
                                            <img src={imagePreview} alt="Preview" className="max-h-64 mx-auto rounded-lg border" />
                                            <Button type="button" variant="outline" size="sm" onClick={() => { setImagePreview(null); setThumbnailImage(null); }} className="absolute top-2 right-2">
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ) : (
                                        <div>
                                            <ImageIcon className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                                            <p className="text-gray-600 mb-2">Click to upload or drag and drop</p>
                                            <p className="text-sm text-gray-400">PNG, JPG, GIF up to 5MB</p>
                                        </div>
                                    )}
                                    <Input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="image-upload" />
                                    <Button type="button" variant="outline" className="mt-4" onClick={() => document.getElementById("image-upload").click()}>
                                        <Upload className="h-4 w-4 mr-2" />
                                        {thumbnailImage ? "Change Image" : "Upload Image"}
                                    </Button>
                                    {thumbnailImage && (<p className="text-sm text-green-600 mt-2">New image selected: {thumbnailImage.name}</p>)}
                                </div>
                            </div>
                        </div>

                        {/* Product Gallery */}
                        <div>
                            <Label>Product Gallery</Label>
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                                <div className="text-center mb-4">
                                    <p className="text-gray-600 mb-2">Add multiple images and videos to your product gallery</p>
                                    <Button type="button" variant="outline" size="sm" onClick={() => galleryInputRef.current?.click()}>
                                        <Upload className="w-4 h-4 mr-2" />
                                        Add Images & Videos
                                    </Button>
                                    <Input
                                        ref={galleryInputRef}
                                        id="gallery"
                                        type="file"
                                        accept="image/*,video/*"
                                        multiple
                                        onChange={handleGalleryUpload}
                                        className="hidden"
                                    />
                                </div>
                                {galleryFiles?.length > 0 && (
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        {galleryFiles.map((item, index) => (
                                            <div key={item.url || index} className="relative group">
                                                {item.type === 'image' ? (
                                                    <img
                                                        src={item.url}
                                                        alt={`Gallery ${index + 1}`}
                                                        className="h-24 w-24 object-cover rounded-lg border"
                                                    />
                                                ) : (
                                                    <video
                                                        src={item.url}
                                                        className="h-24 w-24 object-cover rounded-lg border"
                                                        muted
                                                        playsInline
                                                        controls={false}
                                                    />
                                                )}
                                                {item.existing && (
                                                    <span className="absolute top-1 left-1 text-[10px] bg-gray-800 text-white px-1 rounded">
                                                        existing
                                                    </span>
                                                )}
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="absolute top-1 right-1 h-6 w-6 rounded-full bg-white/50 hover:bg-white/80 transition-colors"
                                                    onClick={() => removeGalleryItem(index)}
                                                >
                                                    <X className="w-4 h-4 text-red-600" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleProductSubmit} disabled={tagsLoading}>
                            {isEditMode ? 'Update Product' : 'Create Product'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* View Product Dialog */}
            <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Product Details (Platform Category)</DialogTitle>
                    </DialogHeader>
                    {viewingProduct && (
                        <div className="space-y-6">
                            {/* Main Media Display */}
                            <div className="flex justify-center">
                                {deriveMediaList(viewingProduct).length > 0 ? (
                                    deriveMediaList(viewingProduct)[selectedMediaIndex]?.type === 'image' ? (
                                        <img
                                            src={deriveMediaList(viewingProduct)[selectedMediaIndex]?.url}
                                            alt={viewingProduct.name}
                                            className="max-w-full max-h-96 object-contain rounded-lg border"
                                        />
                                    ) : (
                                        <video
                                            src={deriveMediaList(viewingProduct)[selectedMediaIndex]?.url}
                                            controls
                                            className="max-w-full max-h-96 object-contain rounded-lg border"
                                        />
                                    )
                                ) : (
                                    <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                                        <ImageIcon className="h-16 w-16 text-gray-400" />
                                        <span className="ml-2 text-gray-500">No media available</span>
                                    </div>
                                )}
                            </div>

                            {/* Gallery Thumbnails */}
                            {deriveMediaList(viewingProduct).length > 1 && (
                                <div className="flex flex-wrap gap-2 mt-4">
                                    {deriveMediaList(viewingProduct).map((item, index) => (
                                        <div
                                            key={item.url || index}
                                            className={`w-20 h-20 border rounded-lg overflow-hidden cursor-pointer ${selectedMediaIndex === index ? 'ring-2 ring-blue-500' : ''}`}
                                            onMouseEnter={() => setSelectedMediaIndex(index)}
                                            onClick={() => setSelectedMediaIndex(index)}
                                        >
                                            {item.type === 'image' ? (
                                                <img src={item.url} alt={`Thumbnail ${index}`} className="w-full h-full object-cover" />
                                            ) : (
                                                <video src={item.url} className="w-full h-full object-cover" />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Product Details */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="font-semibold text-lg">{viewingProduct.name}</h3>
                                        <div className="flex items-center gap-2 mt-2">
                                            <Badge variant="default">{viewingProduct.status}</Badge>
                                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                                Platform Category
                                            </Badge>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <span className="font-medium">Vendor:</span>
                                            <p>{getVendorName(viewingProduct)}</p>
                                        </div>
                                        <div>
                                            <span className="font-medium">Category:</span>
                                            <p>{viewingProduct.category}</p>
                                        </div>
                                        <div>
                                            <span className="font-medium">Price Range:</span>
                                            <p>{formatCurrency(viewingProduct.priceRange?.min)} - {formatCurrency(viewingProduct.priceRange?.max)}</p>
                                        </div>
                                        <div>
                                            <span className="font-medium">Consultation Fee:</span>
                                            <p>{formatCurrency(viewingProduct.consultationFee)}</p>
                                        </div>
                                        <div>
                                            <span className="font-medium">Rating:</span>
                                            <p>{viewingProduct.rating || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <span className="font-medium">Views:</span>
                                            <p>{viewingProduct.views || 0}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h4 className="font-medium mb-2">Description</h4>
                                <p className="text-gray-600">{viewingProduct.shortDescription}</p>
                                {viewingProduct.fullDescription && (<p className="text-gray-600 mt-2">{viewingProduct.fullDescription}</p>)}
                            </div>
                            {viewingProduct.features && viewingProduct.features.length > 0 && (
                                <div>
                                    <h4 className="font-medium mb-2">Features</h4>
                                    <ul className="list-disc list-inside space-y-1">
                                        {viewingProduct.features.map((feature, index) => (<li key={index} className="text-gray-600">{feature}</li>))}
                                    </ul>
                                </div>
                            )}
                            {viewingProduct.tags && viewingProduct.tags.length > 0 && (
                                <div>
                                    <h4 className="font-medium mb-2">Tags</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {viewingProduct.tags.map((tag, index) => (<Badge key={index} variant="outline">{tag}</Badge>))}
                                    </div>
                                </div>
                            )}
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="font-medium">Customizable Packages:</span>
                                    <p>{viewingProduct.customizablePackages ? 'Yes' : 'No'}</p>
                                </div>
                                <div>
                                    <span className="font-medium">Created:</span>
                                    <p>{new Date(viewingProduct.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>Close</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminProductManagement;