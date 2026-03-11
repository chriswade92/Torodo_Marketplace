import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector } from 'react-redux';
import store from './store';

// Auth
import Login from './components/auth/Login';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Admin layout & pages
import Layout from './components/layout/Layout';
import Dashboard from './components/dashboard/Dashboard';
import ProductsPage from './components/products/ProductsPage';
import OrdersPage from './components/orders/OrdersPage';
import CustomersPage from './components/customers/CustomersPage';
import AnalyticsPage from './components/analytics/AnalyticsPage';
import VendorsPage from './components/admin/VendorsPage';

// Vendor layout & pages
import VendorLayout from './components/layout/VendorLayout';
import VendorDashboard from './components/vendor/VendorDashboard';
import VendorProductsPage from './components/vendor/VendorProductsPage';
import VendorOrdersPage from './components/vendor/VendorOrdersPage';
import VendorProfilePage from './components/vendor/VendorProfilePage';
import VendorRegisterPage from './components/vendor/VendorRegisterPage';

import './index.css';

// Redirects to the right dashboard based on user role
const RoleRedirect = () => {
  const { user } = useSelector(s => s.auth);
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/dashboard" replace />;
  if (user.role === 'vendor') return <Navigate to="/vendor/dashboard" replace />;
  return <Navigate to="/vendor/register" replace />;
};

const AdminRoute = ({ children }) => {
  const { user, isAuthenticated } = useSelector(s => s.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

const VendorRoute = ({ children }) => {
  const { user, isAuthenticated } = useSelector(s => s.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user && user.role !== 'vendor') return <Navigate to="/" replace />;
  return children;
};

function App() {
  return (
    <Provider store={store}>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/vendor/register" element={<VendorRegisterPage />} />
            <Route path="/" element={<RoleRedirect />} />
          </Route>

          {/* Admin routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<AdminRoute><Dashboard /></AdminRoute>} />
              <Route path="/products" element={<AdminRoute><ProductsPage /></AdminRoute>} />
              <Route path="/orders" element={<AdminRoute><OrdersPage /></AdminRoute>} />
              <Route path="/customers" element={<AdminRoute><CustomersPage /></AdminRoute>} />
              <Route path="/vendors" element={<AdminRoute><VendorsPage /></AdminRoute>} />
              <Route path="/analytics" element={<AdminRoute><AnalyticsPage /></AdminRoute>} />
            </Route>
          </Route>

          {/* Vendor routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<VendorLayout />}>
              <Route path="/vendor/dashboard" element={<VendorRoute><VendorDashboard /></VendorRoute>} />
              <Route path="/vendor/products" element={<VendorRoute><VendorProductsPage /></VendorRoute>} />
              <Route path="/vendor/orders" element={<VendorRoute><VendorOrdersPage /></VendorRoute>} />
              <Route path="/vendor/profile" element={<VendorRoute><VendorProfilePage /></VendorRoute>} />
            </Route>
          </Route>
        </Routes>
      </Router>
    </Provider>
  );
}

export default App;
