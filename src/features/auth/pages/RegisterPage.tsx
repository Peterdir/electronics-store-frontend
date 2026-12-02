import { UserPlus } from "lucide-react";
import { Link } from "react-router";
import { AuthCardShell } from "../components/AuthCardShell";
import { RegisterForm } from "../components/RegisterForm";

export function RegisterPage() {
  return (
    <AuthCardShell
      icon={<UserPlus aria-hidden="true" className="size-5" />}
      title="Tạo tài khoản"
      subtitle="Đăng ký bằng email và xác thực để bắt đầu mua sắm."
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
    </AuthCardShell>
  );
}
