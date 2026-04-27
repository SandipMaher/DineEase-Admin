// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// import AdminLogin from "./screens/AdminLogin";
// import Dashboard from "./screens/Dashboard";
// import AdminLayout from "./ui/layout/AdminLayout";
// import AdminRegister from "./screens/AdminRegister";
// import MenuManagement from "./screens/MenuManagement";

// export default function App() {
//   return (
//     <BrowserRouter>
//       <Routes>
//         <Route path="/admin/login" element={<AdminLogin />} />
//         <Route path="/admin/register" element={<AdminRegister />} />
//         {/* <Route path="/admin/menu" element={<MenuManagement />} /> */}

//         {/* Protected layout later */}
//         <Route path="/admin" element={<AdminLayout />}>
//           <Route path="dashboard" element={<Dashboard />} />
//           <Route index element={<Navigate to="/admin/dashboard" replace />} />
//           <Route index element={<Navigate to="/admin/menu" replace />} />
//           <Route index element={<Navigate to="/admin/analytics" replace />} />

//         </Route>

//         <Route path="*" element={<Navigate to="/admin/login" replace />} />
//       </Routes>
//     </BrowserRouter>
//   );
// }

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import SuperAdminDashboard from "./screens/SuperAdmin/SuperAdminDashboard";
import RestaurantManagement from "./screens/SuperAdmin/RestaurantManagement";
import SuperAdminLayout from "./screens/SuperAdmin/SuperAdminLayout";

import AdminLogin from "./screens/AdminLogin";
import AdminForgotPassword from "./screens/AdminForgotPassword";
import AdminForgotPassword2 from "./screens/AdminForgotPassword2";
import AdminForgotPassword3 from "./screens/AdminForgotPassword3";
import AdminForgotPassword4 from "./screens/AdminForgotPassword4";

import Dashboard from "./screens/POS";
import AdminLayout from "./ui/layout/AdminLayout";
import AdminRegister from "./screens/AdminRegister";
import MenuManagement from "./screens/MenuManagement";
import TableManagement from "./screens/TableManagement";
import OrderManagement from "./screens/OrderManagement";
import Analytics from "./screens/Dashboard";
import History from "./screens/History";
import Reviews from "./screens/Reviews";
import MyAccount from "./screens/MyAccount";
import LandingPage from "./screens/LandingPage";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function App() {
  return (
    <BrowserRouter>
      <ToastContainer position="top-center" autoClose={2500} />

<Routes>
      {/* Super Admin Routes */}

      <Route path="/super-admin" element={<SuperAdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<SuperAdminDashboard />} />
        <Route path="restaurants" element={<RestaurantManagement />} />
      </Route>


      {/* Admin Routes */}
      
        {/* Public Landing Page - Root Route */}
        <Route path="/" element={<LandingPage />} />

        {/* Auth Pages */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/register" element={<AdminRegister />} />
        {/* <Route path="/email-verification" element={<EmailVerification />} /> */}

        <Route
          path="/admin/forgot-password"
          element={<AdminForgotPassword />}
        />
        <Route path="/verify-code" element={<AdminForgotPassword2 />} />
        <Route path="/set-password" element={<AdminForgotPassword3 />} />
        <Route path="/success-password" element={<AdminForgotPassword4 />} />

        {/* Admin Layout Routes (NOT PROTECTED) */}
        <Route path="/admin" element={<AdminLayout />}>
          {/* Default redirect when visiting /admin */}
          <Route index element={<Navigate to="dashboard" replace />} />

          <Route path="dashboard" element={<Dashboard />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="menu" element={<MenuManagement />} />
          <Route path="tables" element={<TableManagement />} />
          <Route path="Orders" element={<OrderManagement />} />
          <Route path="history" element={<History />} />
          <Route path="reviews" element={<Reviews />} />
          {/* If you add analytics later */}
          {/* <Route path="analytics" element={<Analytics />} /> */}

          <Route path="/admin/account" element={<MyAccount />} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/admin/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
