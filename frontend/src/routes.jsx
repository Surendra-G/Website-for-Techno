import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ECommerceMain from "./components/pages/homepage";
import Login from "./components/authentication/login";
import Signup from "./components/authentication/signup";
import Shop from "./components/shop/shop";
import Category from "./components/category/category";
import About from "./components/about/about";
import Contact from "./components/contact/contact";
import Settings from "./components/pages/setting";
import DashboardMain from "./components/admin/dashboard";
import AdminProductManagement from "./components/admin/products";

// Simple route protection components
const CustomerRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('user_role');
  
  if (!token || role !== 'customer') {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const AdminRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('user_role');
  
  if (!token || role !== 'admin') {
    return <Navigate to="/" replace />;
  }
  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<ECommerceMain />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Signup />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      
      {/* Customer-only routes */}
      <Route path="/shop" element={
        <CustomerRoute>
          <Shop />
        </CustomerRoute>
      } />
      <Route path="/categories" element={
        <CustomerRoute>
          <Category />
        </CustomerRoute>
      } />
      <Route path="/settings" element={
        <CustomerRoute>
          <Settings />
        </CustomerRoute>
      } />
      
      {/* Admin-only routes */}
      <Route path="/admin/dashboard" element={
        <AdminRoute>
          <DashboardMain />
        </AdminRoute>
      } />
      <Route path="/admin/products" element={
        <AdminRoute>
          <AdminProductManagement />
        </AdminRoute>
      } />
      
      {/* Catch-all route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;