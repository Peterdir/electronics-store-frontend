import { Link } from "react-router";
import { AuthCardShell } from "@/features/auth/components/AuthCardShell";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { BrandLogo } from "@/shared/components/BrandLogo";

export function LoginPage() {
  return (
    <AuthCardShell
      headerAlign="center"
      brand={
        <Link
          to="/"
          aria-label="TEC — Trang chủ"
          className="inline-flex rounded-lg outline-none transition-opacity duration-200 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BrandLogo showTagline className="h-14 sm:h-16" />
        </Link>
      }
      title="Đăng nhập"
      subtitle="Sử dụng email và mật khẩu để truy cập tài khoản của bạn."
      footer={
        <p className="text-center">
          Chưa có tài khoản?{" "}
          <Link
            to="/register"
            className="font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            Đăng ký
          </Link>
        </p>
      }
    >
      <LoginForm />

      <div className="mt-4 flex justify-end">
        <Link
          to="/forgot-password"
          className="text-xs font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          Quên mật khẩu?
        </Link>
      </div>
    </AuthCardShell>
  );
}
