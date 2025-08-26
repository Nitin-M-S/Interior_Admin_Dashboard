import React from 'react';
import { Provider } from 'react-redux';
import {
	Navigate,
	Route,
	BrowserRouter as Router,
	Routes,
} from 'react-router-dom';
import AuthGuard from './AuthGuard';
import AdminLayout from './components/components/AdminLayout';
import AdminLogin from './components/components/AdminLogin';
import ProductDetail from './pages/ProductDetail';
import { store } from './store';

import AdminCategoryManagement from './pages/AdminCategoryManagement';
import AdminDashboard from './pages/AdminDashboard';
import AdminListCategories from './pages/AdminListCategories';
import AdminListProducts from './pages/AdminListProducts';
import AdminMessages from './pages/AdminMessages';
import AdminProductManagement from './pages/AdminProductManagement';
import AdminReviews from './pages/AdminReviews';
import AdminVendorDetail from './pages/AdminVendorDetail';
import AdminViews from './pages/AdminViews';

// New admin-specific pages
import AdminAddVendor from './pages/AdminAddVendor';
import AdminListVendors from './pages/AdminListVendors';
import AdminSettings from './pages/AdminSettings';

function App() {
	return (
		<Provider store={store}>
			<Router>
				<Routes>
					<Route path="/login" element={<AdminLogin />} />
					<Route
						path="/"
						element={<Navigate to="/admin/dashboard" replace />}
					/>

					<Route
						path="/admin/*"
						element={
							<AuthGuard>
								<AdminLayout>
									<Routes>
										<Route path="dashboard" element={<AdminDashboard />} />
										<Route path="admin-detail" element={<AdminSettings />} />
										<Route path="views" element={<AdminViews />} />

										{/* Category & Product Management */}
										<Route
											path="category-management"
											element={<AdminCategoryManagement />}
										/>
										<Route
											path="product-management"
											element={<AdminProductManagement />}
										/>

										{/* Vendor Management */}
										<Route path="list-vendors" element={<AdminListVendors />} />
										<Route path="add-vendor" element={<AdminAddVendor />} />
										<Route path="vendor/:id" element={<AdminVendorDetail />} />

										{/* Legacy routes (updated) */}
										<Route
											path="add-category"
											element={<AdminCategoryManagement />}
										/>
										<Route
											path="add-product"
											element={<AdminProductManagement />}
										/>
										<Route
											path="list-categories"
											element={<AdminListCategories />}
										/>
										<Route
											path="list-products"
											element={<AdminListProducts />}
										/>

										<Route path="reviews" element={<AdminReviews />} />
										<Route path="messages" element={<AdminMessages />} />
										<Route path="product/:id" element={<ProductDetail />} />
									</Routes>
								</AdminLayout>
							</AuthGuard>
						}
					/>

					{/* Catch all */}
					<Route
						path="*"
						element={<Navigate to="/admin/dashboard" replace />}
					/>
				</Routes>
			</Router>
		</Provider>
	);
}

export default App;
