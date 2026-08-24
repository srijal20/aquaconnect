import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import VendorDiscovery from './pages/VendorDiscovery';
import VendorDetail from './pages/VendorDetail';
import Login from './pages/Login';
import RegisterCustomer from './pages/RegisterCustomer';
import RegisterVendor from './pages/RegisterVendor';
import NotFound from './pages/NotFound';

import CustomerLayout from './pages/customer/CustomerLayout';
import CustomerOverview from './pages/customer/CustomerOverview';
import OrderTracking from './pages/customer/OrderTracking';
import MySubscriptions from './pages/customer/MySubscriptions';

import VendorLayout from './pages/vendor/VendorLayout';
import VendorOverview from './pages/vendor/VendorOverview';
import VendorProfileEdit from './pages/vendor/VendorProfileEdit';
import VendorProducts from './pages/vendor/VendorProducts';
import VendorPlans from './pages/vendor/VendorPlans';
import VendorPurity from './pages/vendor/VendorPurity';
import VendorOrders from './pages/vendor/VendorOrders';
import VendorReviews from './pages/vendor/VendorReviews';

import AdminLayout from './pages/admin/AdminLayout';
import AdminOverview from './pages/admin/AdminOverview';
import AdminVendors from './pages/admin/AdminVendors';
import AdminOrders from './pages/admin/AdminOrders';
import AdminUsers from './pages/admin/AdminUsers';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/vendors" element={<VendorDiscovery />} />
          <Route path="/vendors/:id" element={<VendorDetail />} />
          <Route path="/join-as-vendor" element={<RegisterVendor />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<RegisterCustomer />} />

          <Route
            path="/account"
            element={
              <ProtectedRoute role="CUSTOMER">
                <CustomerLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<CustomerOverview />} />
            <Route path="orders/:id" element={<OrderTracking />} />
            <Route path="subscriptions" element={<MySubscriptions />} />
          </Route>

          <Route
            path="/vendor"
            element={
              <ProtectedRoute role="VENDOR">
                <VendorLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<VendorOverview />} />
            <Route path="profile" element={<VendorProfileEdit />} />
            <Route path="products" element={<VendorProducts />} />
            <Route path="plans" element={<VendorPlans />} />
            <Route path="purity" element={<VendorPurity />} />
            <Route path="orders" element={<VendorOrders />} />
            <Route path="reviews" element={<VendorReviews />} />
          </Route>

          <Route
            path="/admin"
            element={
              <ProtectedRoute role="ADMIN">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminOverview />} />
            <Route path="vendors" element={<AdminVendors />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="users" element={<AdminUsers />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="bg-slate-900 text-slate-400 text-sm py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-white font-bold">
            <span>💧</span> AquaConnect
          </div>
          <p>Connecting homes with trusted local purified water sellers.</p>
          <p>&copy; {new Date().getFullYear()} AquaConnect. Demo build.</p>
        </div>
      </footer>
    </div>
  );
}
