import { createBrowserRouter, Navigate, type RouteObject } from "react-router";
import { NavigationLayout } from "./layouts/NavigationLayout";
import { StorefrontLayout } from "./layouts/StorefrontLayout";
import { HomePage } from "../features/home/pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { RouteErrorBoundary } from "./pages/RouteErrorBoundary";
import { ForbiddenPage } from "./pages/ForbiddenPage"
import { LoginPage } from "@/features/auth/pages/LoginPage";
import { ProfilePage } from "@/features/auth/pages/ProfilePage"
import {
    GuestOnly,
    RequireAuth,
} from "@/shared/auth/guards"
import { AdminIndexRoute, AdminRoute } from "./routes/AdminRoute";
import { RegisterPage } from "@/features/auth/pages/RegisterPage"
import { CheckEmailPage } from "@/features/auth/pages/CheckEmailPage"
import { VerifyEmailPage } from "@/features/auth/pages/VerifyEmailPage"
import { ForgotPasswordPage } from "@/features/auth/pages/ForgotPasswordPage"
import { ResetPasswordPage } from "@/features/auth/pages/ResetPasswordPage"
import { ProductListPage } from "@/features/catalog/pages/ProductListPage"
import { ProductDetailPage } from "@/features/catalog/pages/ProductDetailPage";
import { ComparePage } from "@/features/catalog/pages/ComparePage";
import { CartPage } from "@/features/cart/pages/CartPage";
import { CheckoutPage } from "@/features/checkout/pages/CheckoutPage";
import { CheckoutSuccessPage } from "@/features/checkout/pages/CheckoutSuccessPage";
import { GuestOrderPage } from "@/features/guest-orders/pages/GuestOrderPage";
import { AddressesPage } from "@/features/address/pages/AddressesPage";
import { PaymentResultPage } from "@/features/payment/pages/PaymentResultPage";
import { AccountLayout } from "./layouts/AccountLayout";
import { ChangePasswordPage } from "@/features/auth/pages/ChangePasswordPage";
import { OrdersPage } from "@/features/orders/pages/OrdersPage";
import { OrderDetailPage } from "@/features/orders/pages/OrderDetailPage";
import { ReviewsPage } from "@/features/reviews/pages/ReviewsPage";
import { WishlistPage } from "@/features/wishlist/pages/WishlistPage";
import { ReturnRequestPage } from "@/features/returns/pages/ReturnRequestPage";
import { PolicyPage } from "@/features/policies/pages/PolicyPage";
import { CouponsPage } from "@/features/coupons/pages/CouponsPage";

const routes: RouteObject[] = [
    {
        path: '/',
        Component: StorefrontLayout,
        ErrorBoundary: RouteErrorBoundary,
        children: [
            { index: true, Component: HomePage },
            { path: "coupons", Component: CouponsPage },
            { path: "policies/:slug", Component: PolicyPage },
            {
                path: "login",
                element: (
                    <GuestOnly>
                        <LoginPage />
                    </GuestOnly>
                ),
            },
            {
                path: "register",
                element: (
                    <GuestOnly>
                        <RegisterPage />
                    </GuestOnly>
                ),
            },
            {
                path: "register/check-email",
                Component: CheckEmailPage,
            },
            {
                path: "verify-email",
                Component: VerifyEmailPage,
            },
            {
                path: "forgot-password",
                Component: ForgotPasswordPage,
            },
            {
                path: "reset-password",
                Component: ResetPasswordPage,
            },
            {
                path: "/products",
                Component: ProductListPage
            },
            { 
                path: "products/:id", 
                Component: ProductDetailPage 
            },
            {
                path: "compare",
                Component: ComparePage,
            },
            {
                path: "cart",
                Component: CartPage,
            },
            {
                path: "checkout",
                Component: CheckoutPage,
            },
            { path: "track-order", Component: GuestOrderPage },
            { path: "track-order/:orderId", Component: GuestOrderPage },
            {
                path: "checkout/success/:orderId",
                Component: CheckoutSuccessPage,
            },
            {
                path: "account",
                element: (
                    <RequireAuth>
                        <AccountLayout />
                    </RequireAuth>
                ),
                children: [
                    {
                        index: true,
                        element: <Navigate to="profile" replace />,
                    },
                    {
                        path: "profile",
                        Component: ProfilePage,
                    },
                    {
                        path: "addresses",
                        Component: AddressesPage,
                    },
                    {
                        path: "password",
                        Component: ChangePasswordPage,
                    },
                    {
                        path: "orders",
                        Component: OrdersPage,
                    },
                    {
                        path: "orders/:id",
                        Component: OrderDetailPage,
                    },
                    {
                        path: "reviews",
                        Component: ReviewsPage,
                    },
                    {
                        path: "wishlist",
                        Component: WishlistPage,
                    },
                    {
                        path: "coupons",
                        element: <CouponsPage mine />,
                    },
                    {
                        path: "returns/new",
                        Component: ReturnRequestPage,
                    },
                ],
            },
            {
                path: "payment/result",
                Component: PaymentResultPage,
            },
        ],
    },
    {
        path: "/admin",
        Component: AdminRoute,
        ErrorBoundary: RouteErrorBoundary,
        children: [
            {
                path: "users",
                lazy: async () => {
                    const { AdminUsersPage } = await import("@/features/admin/users/pages/AdminUsersPage");
                    return { Component: AdminUsersPage };
                },
            },
            {
                path: "dashboard",
                lazy: async () => {
                    const { DashboardPage } = await import("@/features/admin/dashboard/pages/DashboardPage");
                    return { Component: DashboardPage };
                },
            },
            {
                path: "users/:id",
                lazy: async () => {
                    const { AdminUserDetailPage } = await import("@/features/admin/users/pages/AdminUserDetailPage");
                    return { Component: AdminUserDetailPage };
                },
            },
            {
                path: "coupons",
                lazy: async () => {
                    const { CouponsPage } = await import("@/features/admin/coupons/pages/CouponsPage");
                    return { Component: CouponsPage };
                },
            },
            {
                path: "reviews",
                lazy: async () => {
                    const { AdminReviewsPage } = await import("@/features/admin/reviews/pages/AdminReviewsPage");
                    return { Component: AdminReviewsPage };
                },
            },
            {
                path: "return-requests",
                lazy: async () => {
                    const { ReturnRequestsPage } = await import("@/features/admin/returns/pages/ReturnRequestsPage");
                    return { Component: ReturnRequestsPage };
                },
            },
            {
                path: "reports",
                lazy: async () => {
                    const { ReportsPage } = await import("@/features/admin/reports/pages/ReportsPage");
                    return { Component: ReportsPage };
                },
            },
            {
                path: "inventory",
                lazy: async () => {
                    const { InventoryPage } = await import("@/features/admin/inventory/pages/InventoryPage");
                    return { Component: InventoryPage };
                },
            },
            {
                path: "products/:id/edit",
                lazy: async () => {
                    const { EditProductPage } = await import("@/features/admin/products/pages/EditProductPage");
                    return { Component: EditProductPage };
                },
            },
            {
                path: "products/new",
                lazy: async () => {
                    const { AdminCreateProductPage } = await import("@/features/admin/products/pages/AdminCreateProductPage");
                    return { Component: AdminCreateProductPage };
                },
            },
            {
                path: "products",
                lazy: async () => {
                    const { AdminProductsPage } = await import("@/features/admin/products/pages/AdminProductsPage");
                    return { Component: AdminProductsPage };
                },
            },
            {
                index: true,
                Component: AdminIndexRoute,
            },
            {
                path: "brands",
                lazy: async () => {
                    const { AdminBrandsPage } = await import("@/features/admin/brands/pages/AdminBrandsPage");
                    return { Component: AdminBrandsPage };
                },
            },
            {
                path: "categories",
                lazy: async () => {
                    const { AdminCategoriesPage } = await import("@/features/admin/categories/pages/AdminCategoriesPage");
                    return { Component: AdminCategoriesPage };
                },
            },
            {
                path: "orders/:id",
                lazy: async () => {
                    const { AdminOrderDetailPage } = await import("@/features/admin/orders/pages/AdminOrderDetailPage");
                    return { Component: AdminOrderDetailPage };
                },
            },
            {
                path: "orders",
                lazy: async () => {
                    const { AdminOrdersPage } = await import("@/features/admin/orders/pages/AdminOrdersPage");
                    return { Component: AdminOrdersPage };
                },
            },
        ],
    },
    {
        path: '/forbidden',
        Component: ForbiddenPage,
        ErrorBoundary: RouteErrorBoundary,
    },
    {
        path: '*',
        Component: NotFoundPage,
        ErrorBoundary: RouteErrorBoundary,
    },
];

export const router = createBrowserRouter([
    { Component: NavigationLayout, children: routes },
]);
