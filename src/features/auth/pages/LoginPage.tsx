import { Link } from "react-router";
import { AuthCardShell } from "@/features/auth/components/AuthCardShell";
import { GoogleSignInSection } from "@/features/auth/components/GoogleSignInSection";
import { LoginForm } from "@/features/auth/components/LoginForm";

export function LoginPage() {
  return (
    <AuthCardShell
      authMode="login"
      badge="Chào mừng trở lại"
      title="Đăng nhập"
      titleAccent="TEC"
      subtitle="Truy cập tài khoản để quản lý đơn hàng, danh sách yêu thích và ưu đãi thành viên."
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
      <GoogleSignInSection mode="login" />
    </AuthCardShell>
  );
}
