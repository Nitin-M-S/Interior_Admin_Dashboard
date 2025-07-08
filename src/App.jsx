import {
  Route,
  BrowserRouter as Router,
  Routes,
  useLocation,
} from "react-router-dom";
import AdminLogin from "./components/AdminLogin";

import AdminLayout from "./components/AdminLayout";
import AddCategory from "./pages/AddCategory";
import AddProduct from "./pages/AddProduct";
import AddVendor from "./pages/AddVendor";
import AdminDashboard from "./pages/AdminDashboard";
import ListCategories from "./pages/ListCategories";
import ListProducts from "./pages/ListProducts";
import ListVendors from "./pages/ListVendors";
import Reviews from "./pages/Reviews";
import VendorDetail from "./pages/VendorDetail";
import Views from "./pages/Views";

function AppContent() {
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith("/vendor");

  return (
    <div className="relative">
      {/* <div className={!isAdminRoute ? " pt-0" : ""}> */}
      <Routes>
        <Route path="/" element={<AdminLogin />} />
        <Route path="/vendor" element={<AdminLogin />} />
        <Route path="/vendor/*" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="views" element={<Views />} />
          <Route path="add-category" element={<AddCategory />} />
          <Route path="add-product" element={<AddProduct />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="list-categories" element={<ListCategories />} />
          <Route path="list-products" element={<ListProducts />} />
          {/* <Route path="add-vendor" element={<AddVendor />} /> */}
          {/* <Route path="list-vendors" element={<ListVendors />} /> */}
          <Route path="vendor/:id" element={<VendorDetail />} />
        </Route>
      </Routes>
    </div>
    // </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
