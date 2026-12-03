import { AlertCircle, ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import { PageTransition } from "@/shared/motion/PageTransition";
import { AdminPageHeader } from "../../components/AdminPageHeader";
import { ProductForm } from "../components/ProductForm";
import { isCurrentProductSession, useProductSession } from "../queries";

export function AdminCreateProductPage() {
  const session = useProductSession();
  if (!isCurrentProductSession(session)) {
    return (
      <p
        role="alert"
        className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
      >
        <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>Phiên quản trị không hợp lệ. Vui lòng đăng nhập lại.</span>
      </p>
    );
  }
  return (
    <PageTransition>
      <section className="space-y-6">
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>Về danh sách sản phẩm</span>
        </Link>
        <AdminPageHeader
          title="Tạo sản phẩm"
          description="Nhập thông tin, thông số kỹ thuật, biến thể và ảnh sản phẩm."
        />
        <ProductForm key={`${session.userId}:${session.role}`} session={session} />
      </section>
    </PageTransition>
  );
}
