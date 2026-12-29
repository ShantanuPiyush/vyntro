import { Navigate, Route, Routes } from "react-router-dom";
import { BaseProvider, SAAuthProvider, useBase } from "./context.jsx";
import SuperAdminLogin from "./SuperAdminLogin.jsx";
import Layout, { Guard } from "./Layout.jsx";
import Tenants from "./pages/Tenants.jsx";
import ComingSoon from "./pages/ComingSoon.jsx";
import CreateTenant from "./pages/CreateTenant.jsx";

function Go({ to }) {
  const base = useBase();
  return <Navigate to={`${base}${to}`} replace />;
}

/*
  Mount in App.jsx (outside any other protected layout):
    <Route path="/super-admin/*" element={<SuperAdminApp basePath="/super-admin" />} />
  Keep `path` and `basePath` in sync if you change the prefix.
*/
export default function SuperAdminApp({ basePath = "/super-admin" }) {
  return (
    <BaseProvider value={basePath}>
      <SAAuthProvider>
        <Routes>
          <Route path="login" element={<SuperAdminLogin />} />

          <Route element={<Guard />}>
            <Route element={<Layout />}>
              <Route index element={<Go to="/tenants" />} />
              <Route path="tenants" element={<Tenants />} />
              <Route path="tenants/new" element={<CreateTenant />} />
              <Route path="tenants/:id/edit" element={<ComingSoon title="Edit Tenant" />} />

              {/* Placeholder routes: pages to be built */}
              <Route path="dashboard" element={<ComingSoon title="Dashboard" />} />
              <Route path="companies" element={<ComingSoon title="Companies" />} />
              <Route path="users" element={<ComingSoon title="Users" />} />
              <Route path="roles" element={<ComingSoon title="Roles" />} />
              <Route path="permissions" element={<ComingSoon title="Permissions" />} />
              <Route path="user-role-assignment" element={<ComingSoon title="User Role Assignment" />} />
              <Route path="*" element={<ComingSoon title="Page not found" />} />
            </Route>
          </Route>
        </Routes>
      </SAAuthProvider>
    </BaseProvider>
  );
}
