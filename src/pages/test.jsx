// <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
//   <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
//     <DialogHeader>
//       <DialogTitle>
//         {isEditMode ? 'Edit Product' : 'Add New Product'}
//       </DialogTitle>
//     </DialogHeader>
//     <div className="space-y-6">
//       {/* ... (all your existing form fields) ... */}
      
//       {/* ✅ FIXED: Image Upload */}
//       <div>
//         <Label>Product Image</Label>
//         <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
//           <div className="text-center">
//             {imagePreview ? (
//               <div className="relative">
//                 <img
//                   src={imagePreview}
//                   alt="Preview"
//                   className="max-h-64 mx-auto rounded-lg border"
//                 />
//                 <Button
//                   type="button"
//                   variant="outline"
//                   size="sm"
//                   onClick={() => {
//                     setImagePreview(null);
//                     setSelectedImage(null);
//                   }}
//                   className="absolute top-2 right-2"
//                 >
//                   <X className="h-4 w-4" />
//                 </Button>
//               </div>
//             ) : (
//               <div>
//                 <ImageIcon className="h-16 w-16 mx-auto text-gray-400 mb-4" />
//                 <p className="text-gray-600 mb-2">
//                   Click to upload or drag and drop
//                 </p>
//                 <p className="text-sm text-gray-400">PNG, JPG, GIF up to 5MB</p>
//               </div>
//             )}

//             {/* Hidden file input */}
//             <Input
//               type="file"
//               accept="image/*"
//               onChange={handleImageUpload}
//               className="hidden"
//               id="image-upload"
//             />

//             {/* Upload button triggers file input manually */}
//             <Button
//               type="button"
//               variant="outline"
//               className="mt-4"
//               onClick={() => {
//                 console.log("📸 Upload button clicked!");
//                 document.getElementById("image-upload").click();
//               }}
//             >
//               <Upload className="h-4 w-4 mr-2" />
//               {selectedImage ? "Change Image" : "Upload Image"}
//             </Button>

//             {selectedImage && (
//               <p className="text-sm text-green-600 mt-2">
//                 New image selected: {selectedImage.name}
//               </p>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* ✅ NEW: Gallery Section for Multiple Images and Videos */}
//       <div>
//         <Label>Product Gallery</Label>
//         <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
//           <div className="text-center mb-4">
//             <p className="text-gray-600 mb-2">
//               Add multiple images and videos to your product gallery
//             </p>
//             <div className="flex justify-center gap-4">
//               {/* Image Upload Button */}
//               <Button
//                 type="button"
//                 variant="outline"
//                 onClick={() => document.getElementById('gallery-image-upload').click()}
//               >
//                 <Upload className="h-4 w-4 mr-2" />
//                 Add Images
//               </Button>
              
//               {/* Video Upload Button */}
//               <Button
//                 type="button"
//                 variant="outline"
//                 onClick={() => document.getElementById('gallery-video-upload').click()}
//               >
//                 <VideoIcon className="h-4 w-4 mr-2" />
//                 Add Videos
//               </Button>
//             </div>
            
//             {/* Hidden file inputs */}
//             <Input
//               type="file"
//               accept="image/*"
//               multiple
//               onChange={handleGalleryImageUpload}
//               className="hidden"
//               id="gallery-image-upload"
//             />
//             <Input
//               type="file"
//               accept="video/*"
//               multiple
//               onChange={handleGalleryVideoUpload}
//               className="hidden"
//               id="gallery-video-upload"
//             />
//           </div>
          
//           {/* Gallery Preview */}
//           {galleryItems.length > 0 ? (
//             <div className="grid grid-cols-3 gap-4 mt-4">
//               {galleryItems.map((item, index) => (
//                 <div key={index} className="relative group">
//                   {item.type === 'image' ? (
//                     <img
//                       src={item.preview}
//                       alt={`Gallery item ${index + 1}`}
//                       className="w-full h-32 object-cover rounded-lg"
//                     />
//                   ) : (
//                     <video className="w-full h-32 object-cover rounded-lg">
//                       <source src={item.preview} type={item.file.type} />
//                       Your browser does not support the video tag.
//                     </video>
//                   )}
//                   <Button
//                     type="button"
//                     variant="destructive"
//                     size="sm"
//                     className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
//                     onClick={() => removeGalleryItem(index)}
//                   >
//                     <X className="h-3 w-3" />
//                   </Button>
//                 </div>
//               ))}
//             </div>
//           ) : (
//             <p className="text-gray-500 text-center py-4">
//               No gallery items added yet.
//             </p>
//           )}
//         </div>
//       </div>

//       {/* Customizable Packages */}
//       {/* ... (rest of your form) ... */}
//     </div>
//     <DialogFooter>
//       <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
//         Cancel
//       </Button>
//       <Button onClick={handleProductSubmit} disabled={tagsLoading}>
//         {isEditMode ? 'Update Product' : 'Create Product'}
//       </Button>
//     </DialogFooter>
//   </DialogContent>
// </Dialog>


	// const handleProductSubmit = async () => {
	// 	if (!validateForm()) return;

	// 	try {
	// 		const productDataPayload = {
	// 			name: productData.name.trim(),
	// 			vendorId: productData.vendorId,
	// 			category: productData.category,
	// 			shortDescription: productData.shortDescription.trim(),
	// 			fullDescription: productData.fullDescription.trim(),
	// 			priceRange: {
	// 				min: productData.priceRange.min,
	// 				max: productData.priceRange.max,
	// 				currency: productData.priceRange.currency || "INR"
	// 			},
	// 			consultationFee: productData.consultationFee || 0,
	// 			features: productData.features.filter((item) => item.trim()),
	// 			tags: productData.tags.filter((item) => item.trim()),
	// 			customizablePackages: productData.customizablePackages,
	// 			status: productData.status || 'active'
	// 		};

	// 		console.log('🔍 Submitting Product Data:', productDataPayload, thumbnailImage, galleryFiles);

	// 		if (isEditMode && editingProduct) {
	// 			// Update existing product
	// 			const result = await updateProduct({
	// 				productId: editingProduct._id,
	// 				productData: productDataPayload,
	// 				images: {
	// 					thumbnail: thumbnailImage,
	// 					gallery: galleryFiles.map(item => item.file)
	// 				},
	// 			}).unwrap();

	// 			console.log('✅ Product updated successfully:', result);

	// 			addNotification({
	// 				type: 'success',
	// 				message: 'Product updated successfully!',
	// 				duration: 3000,
	// 			});
	// 		} else {
	// 			// Create new product - consistent with inspirational code structure
	// 			const result = await createProduct({
	// 				productData: productDataPayload,
	// 				images: {
	// 					thumbnail: thumbnailImage,
	// 					gallery: galleryFiles.map(item => item.file)
	// 				},
	// 			}).unwrap();

	// 			console.log('✅ Product created successfully:', result);

	// 			addNotification({
	// 				type: 'success',
	// 				message: 'Product created successfully!',
	// 				duration: 3000,
	// 			});
	// 		}

	// 		resetForm();
	// 		setIsDialogOpen(false);

	// 		// Add slight delay before refetch for better UX
	// 		setTimeout(() => refetchProducts(), 500);

	// 	} catch (error) {
	// 		console.error('❌ Product submit error:', error);

	// 		// Enhanced error handling matching inspirational code
	// 		if (error.data?.errors) {
	// 			let errorMessages;

	// 			if (Array.isArray(error.data.errors)) {
	// 				if (typeof error.data.errors[0] === 'string') {
	// 					errorMessages = error.data.errors.join('\n');
	// 				} else {
	// 					errorMessages = error.data.errors
	// 						.map((err) => {
	// 							const field = err.field || err.path || err.param || 'Unknown field';
	// 							const message = err.message || err.msg || 'Unknown error';
	// 							return ${field}: ${message};
	// 						})
	// 						.join('\n');
	// 				}
	// 			} else {
	// 				errorMessages = 'Validation failed';
	// 			}

	// 			addNotification({
	// 				type: 'error',
	// 				message: Validation errors:\n${errorMessages},
	// 				duration: 5000,
	// 			});
	// 		} else if (error.data?.validationDetails) {
	// 			const errorMessages = error.data.validationDetails
	// 				.map((err) => {
	// 					const field = err.field || err.path || err.param || 'Unknown field';
	// 					const message = err.message || err.msg || 'Unknown error';
	// 					return ${field}: ${message};
	// 				})
	// 				.join('\n');

	// 			addNotification({
	// 				type: 'error',
	// 				message: Validation errors:\n${errorMessages},
	// 				duration: 5000,
	// 			});
	// 		} else {
	// 			addNotification({
	// 				type: 'error',
	// 				message: error.data?.message || 'Failed to save product. Please try again.',
	// 				duration: 5000,
	// 			});
	// 		}
	// 	}
	// };

  Edit product with proper data mapping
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
			features:
				product.features && product.features.length > 0
					? product.features
					: [''],
			tags: product.tags || [], // ✅ FIXED: Handle tags properly
			status: product.status || 'active',
			customizablePackages: product.customizablePackages || false,
		});

		// ✅ FIXED: Handle existing product image
		if (product.thumbnailImage) {
			setImagePreview(product.thumbnailImage.url);
		} else {
			setImagePreview(null);
		}
		setThumbnailImage(null); // Clear selected image for edit
		setIsDialogOpen(true);
	};

	// View product
	const handleViewProduct = (product) => {
		setViewingProduct(product);
		setIsViewModalOpen(true);
	};