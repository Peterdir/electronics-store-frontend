import { Link } from "react-router";
import { AuthCardShell } from "../components/AuthCardShell";
import { GoogleSignInSection } from "../components/GoogleSignInSection";
import { RegisterForm } from "../components/RegisterForm";

export function RegisterPage() {
  return (
    <AuthCardShell
      authMode="register"
      badge="Thành viên mới"
      title="Tạo tài khoản"
      titleAccent="TEC"
      subtitle="Đăng ký bằng email và xác thực để bắt đầu trải nghiệm mua sắm chính hãng."
      footer={
        <p className="text-center">
          Đã có tài khoản?{" "}
          <Link
            to="/login"
            className="font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            Đăng nhập
          </Link>
        </p>
      }
    >
      <RegisterForm />
      <GoogleSignInSection mode="register" />
    </AuthCardShell>
  );
}
