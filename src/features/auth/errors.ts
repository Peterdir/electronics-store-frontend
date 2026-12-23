import { ApiError } from "@/shared/api/errors";

export function getLoginErrorMessage(error: Error): string {
  if (error instanceof ApiError) {
    if (error.message.includes("uses Google Sign-In")) {
      return "Tài khoản này sử dụng đăng nhập Google. Vui lòng chọn đăng nhập bằng Google bên dưới hoặc dùng Quên mật khẩu để tạo mật khẩu.";
    }

    if (error.message.includes("not verified yet")) {
      return "Tài khoản chưa xác thực. Vui lòng kiểm tra email.";
    }

    if (error.message.includes("locked")) {
      return "Tài khoản đã bị khóa. Vui lòng liên hệ hỗ trợ.";
    }

    if (
      error.status === 401 ||
      error.status === 404 ||
      (error.status === 400 && !error.isValidation)
    ) {
      return "Email hoặc mật khẩu không đúng.";
    }

    if (error.status === 0) {
      return "Không thể kết nối máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại.";
    }
  }

  return "Đăng nhập thất bại. Vui lòng thử lại sau.";
}

export function getGoogleLoginErrorMessage(error: Error): string {
  if (error instanceof ApiError) {
    if (error.message.includes("only available for customer accounts")) {
      return "Đăng nhập Google chỉ hỗ trợ cho tài khoản khách hàng. Vui lòng đăng nhập bằng email và mật khẩu.";
    }

    if (error.message.includes("locked")) {
      return "Tài khoản đã bị khóa. Vui lòng liên hệ hỗ trợ.";
    }

    if (error.message.includes("already linked to another Google account")) {
      return "Email này đã được liên kết với một tài khoản Google khác.";
    }

    if (error.message.includes("email is not verified")) {
      return "Email của tài khoản Google này chưa được xác thực.";
    }

    if (error.message.includes("not configured on this server")) {
      return "Hệ thống chưa cấu hình đăng nhập Google. Vui lòng đăng nhập bằng email và mật khẩu.";
    }

    if (
      error.message.includes("Invalid or expired Google ID token") ||
      error.message.includes("Google ID token is required") ||
      error.message.includes("missing subject") ||
      error.message.includes("email is unavailable")
    ) {
      return "Phiên xác thực Google không hợp lệ hoặc đã hết hạn. Vui lòng thử lại.";
    }

    if (error.status === 0) {
      return "Không thể kết nối máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại.";
    }
  }

  return "Đăng nhập bằng Google thất bại. Vui lòng thử lại sau.";
}

export function getSetPasswordErrorMessage(error: Error): string {
  if (error instanceof ApiError) {
    if (error.message.includes("Password is already set")) {
      return "Tài khoản đã có mật khẩu. Vui lòng dùng mục Đổi mật khẩu.";
    }

    if (error.message.includes("Passwords do not match")) {
      return "Mật khẩu xác nhận không khớp.";
    }

    if (error.status === 0) {
      return "Không thể kết nối máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại.";
    }
  }

  return error.message || "Không thể thiết lập mật khẩu. Vui lòng thử lại.";
}
