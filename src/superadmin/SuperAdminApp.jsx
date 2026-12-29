import { Navigate, Route, Routes } from "react-router-dom";
import { BaseProvider, SAAuthProvider, useBase } from "./context.jsx";
import SuperAdminLogin from "./SuperAdminLogin.jsx";
import Layout, { Guard } from "./Layout.jsx";
import Tenants from "./pages/Tenants.jsx";
import ComingSoon from "./pages/ComingSoon.jsx";

function Go({ to }) {
  const base = useBase();
  return <Navigate to={`${base}${to}`} replace />;
}

/*
  App.jsx me bas ye ek line jodni hai:
    <Route path="/super-admin/*" element={<SuperAdminApp basePath="/super-admin" />} />
  (path aur basePath dono same rakhna. Prefix badalna ho to dono jagah badal do.)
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
              <Route path="tenants/new" element={<ComingSoon title="Create Tenant" />} />
              <Route path="tenants/:id/edit" element={<ComingSoon title="Edit Tenant" />} />

              {/* khali routes: design aane par page bana denge */}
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
