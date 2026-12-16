import React from 'react';
import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import HomePage from '../pages/HomePage';
import ExplorePage from '../pages/ExplorePage';
import PropertyDetailsPage from '../pages/PropertyDetailsPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import TenantDashboardPage from '../pages/TenantDashboardPage';
import OwnerDashboardPage from '../pages/OwnerDashboardPage';
import AddPropertyPage from '../pages/AddPropertyPage';
import ContactPage from '../pages/ContactPage';
import NotFoundPage from '../pages/NotFoundPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/explore" element={<ExplorePage />} />
      <Route path="/properties/:id" element={<PropertyDetailsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/contact" element={<ContactPage />} />

      <Route
        path="/tenant/dashboard"
        element={
          <ProtectedRoute requiredRole="tenant">
            <TenantDashboardPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/owner/dashboard"
        element={
          <ProtectedRoute requiredRole="owner">
            <OwnerDashboardPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/add-property"
        element={
          <ProtectedRoute requiredRole="owner">
            <AddPropertyPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/owner/edit-property/:id"
        element={
          <ProtectedRoute requiredRole="owner">
            <AddPropertyPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
