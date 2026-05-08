import axios from "axios";
import type { AxiosRequestConfig, AxiosResponse } from "axios";

/* =========================================
   🌐 BASE URL
========================================= */
// export const BASE_URL = "http://localhost:5000/api";
//  export const FILE_BASE_URL = "http://localhost:5000";
// export const BASE_URL = "http://localhost:5001/api";
// export const FILE_BASE_URL = "http://localhost:5001";

export const BASE_URL = "https://restro-backend-olp1.onrender.com/api";
export const FILE_BASE_URL = "https://restro-backend-olp1.onrender.com";

/* =========================================
   🔥 AXIOS INSTANCE
========================================= */
const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    Accept: "application/json",
    // "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
const token =
  localStorage.getItem("admin_token") ||
  sessionStorage.getItem("admin_token");

if (token) {
  config.headers.Authorization = `Bearer ${token}`;
}

  return config;
});

/* =========================================
   🔗 ALL API PATHS
========================================= */
export const URL_PATH = {

/* ---------- SUPER ADMIN ---------- */
SuperAdminDashboard: "/superadmin/dashboard",
SuperAdminRestaurants: "/superadmin/restaurants",
UpdateRestaurant: (id: string) => `/superadmin/restaurants/${id}`,
DeleteRestaurant: (id: string) => `/superadmin/restaurants/${id}`,


  /* ---------- ADMIN AUTH ---------- */
  AdminRegister: "/admin/register",
  AdminLogin: "/admin/login",
  

   /* ---------- PASSWORD RESET ---------- */
  adminForgotPassword: "/admin/forgot-password",
  adminVerifyResetCode: "/admin/verify-otp",
  adminResetPassword: "/admin/reset-password",

 /* ---------- TABLES ---------- */
Tables: "/tables",
GetTables: "/tables",
CreateTable: "/tables",
UpdateTable: (id: string) => `/tables/${id}`,
DeleteTable: (id: string) => `/tables/${id}`,
  // getTables: "/",


  /* ---------- MENU and Categories---------- */
Categories: "/menu/category",
GetCategories: "/menu/category/admin",
DeleteCategory: (id: string) => `/menu/category/${id}`,

Dishes: "/menu/dish",
GetDishes:"/menu/dish/admin",
UpdateDish: (id: string) => `/menu/dish/${id}`,
DeleteDish: (id: string) => `/menu/dish/${id}`,
ToggleDish: (id: string) => `/menu/dish/${id}/toggle`,

//========Admin Profile
GetAdminProfile: "/admin/profile",
UpdateAdminProfile: "/admin/profile",
ChangePassword: "/admin/change-password",

//========REPORT Export
ExportReport: "/export-report",


  /* ---------- ORDERS ---------- */
  ActiveOrder: (tableId: string) => `/orders/active/${tableId}`, // GET active order for a table
  PlaceOrder: "/orders/place", // POST new order
  PayOrder: (id: string) => `/orders/${id}/pay`,
  GetOrders: "/orders",
GetOrderById: (id: string) => `/orders/${id}`,
UpdateActiveOrderCustomer: (tableId: string) => `/orders/active/${tableId}/customer`,

DeleteOrder: (id: string) => `/orders/${id}`,

ApproveOrder: (id: string) => `/orders/${id}/approve`,
RejectOrder: (id: string) => `/orders/${id}/reject`,

SendBill: "/sendbill",


/* ---------- REVIEWS ---------- */
SubmitReview: "/reviews/submit",

Reviews: "/reviews", // GET all reviews
CreateReview: "/reviews", // POST create review
GetReviewById: (id: string) => `/reviews/${id}`,
UpdateReview: (id: string) => `/reviews/${id}`,
DeleteReview: (id: string) => `/reviews/${id}`,


} as const;




/* =========================================
   ✅ API HELPER (Typed)
========================================= */
type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export default async function API<T = any>(
  method: HttpMethod,
  path: string,
  data?: unknown,
  config: AxiosRequestConfig = {}
): Promise<T> {
  const res: AxiosResponse<T> = await apiClient({
    method,
    url: path,
    data,
    ...config,
  });
  return res.data;
}

export async function API_FILE(
  path: string,
  config: AxiosRequestConfig = {}
): Promise<AxiosResponse<Blob>> {
  return await apiClient({
    method: "GET",
    url: path,
    responseType: "blob",
    headers: {
      Accept:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    },
    ...config,
  });
}