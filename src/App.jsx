import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ProductLibrary from "./pages/ProductLibrary.jsx";
import Collection from "./pages/Collection.jsx";
import AddProduct from "./pages/AddProduct.jsx";
import NotFound from "./pages/NotFound.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import SuperAdminApp from "./superadmin/SuperAdminApp.jsx";
import CompanyForm from "./pages/CompanyForm.jsx";
import { CompanyList, CompanyDetails } from "./pages/CompanyPages.jsx";
import UserForm from "./pages/UserForm.jsx";
import { UserList, UserDetails } from "./pages/UserPages.jsx";

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />

      {/* Super Admin: apna login + apna layout, isliye protected block ke bahar */}
      <Route path="/super-admin/*" element={<SuperAdminApp basePath="/super-admin" />} />

      {/* Protected: sidebar wala layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/products" element={<Navigate to="/products/library" replace />} />
          <Route path="/products/library" element={<ProductLibrary />} />
          <Route path="/products/add" element={<AddProduct />} />
          <Route path="/products/collection" element={<Collection />} />
          <Route path="/company" element={<CompanyList />} />
          <Route path="/company/new" element={<CompanyForm />} />
          <Route path="/company/:id" element={<CompanyDetails />} />
          <Route path="/company/:id/edit" element={<CompanyForm />} />
          <Route path="/users" element={<UserList />} />
          <Route path="/users/new" element={<UserForm />} />
          <Route path="/users/:id" element={<UserDetails />} />
          <Route path="/users/:id/edit" element={<UserForm />} />
          {/* Aage naye page yahin add karna */}
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}