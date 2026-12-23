import { AlertCircle, ArrowLeft, CheckCircle2, Info } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";
import { AuthProviderBadge } from "@/features/auth/components/AuthProviderBadge";
import { ApiError } from "@/shared/api/errors";
import { RequireRole } from "@/shared/auth/guards";
import { PERMISSIONS } from "@/shared/auth/permissions";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { isPositiveLongId } from "@/shared/types/common";
import { AdminPageHeader } from "../../components/AdminPageHeader";
import { UserRoleDialog } from "../components/UserRoleDialog";
import { UserStatusAction } from "../components/UserStatusAction";
import { UserStatusBadge } from "../components/UserStatusBadge";
import { useAdminUser, useUsersSession, type UsersSession } from "../queries";

export function AdminUserDetailPage() {
  const { id } = useParams();
  const snapshot = useUsersSession();

  return (
    <RequireRole roles={PERMISSIONS["user.view"]}>
      {!isPositiveLongId(id) ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p className="font-medium">Mã người dùng không hợp lệ.</p>
        </div>
      ) : (
        snapshot && (
          <UserDetailContent
            key={`${snapshot.userId}:${snapshot.role}:${snapshot.token}:${id}`}
            id={id}
            snapshot={snapshot}
          />
        )
      )}
    </RequireRole>
  );
}

function UserDetailContent({ id, snapshot }: { id: string; snapshot: UsersSession }) {
  const query = useAdminUser(id, snapshot);
  const [blocked, setBlocked] = useState(false);
  const [missing, setMissing] = useState(false);
  const [notice, setNotice] = useState("");
  const notFound = missing || (query.error instanceof ApiError && query.error.status === 404);
  const user = query.data;

  return (
    <PageTransition>
      <section className="space-y-6">
        <Link
          to="/admin/users"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>Danh sách người dùng</span>
        </Link>
        <AdminPageHeader title="Chi tiết người dùng" />
        {query.isPending && (
          <div className="space-y-4">
            <p role="status" className="sr-only">Đang tải người dùng…</p>
            <SkeletonBlock className="h-60 w-full rounded-2xl" />
          </div>
        )}
        {notice && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm leading-6 text-emerald-200"
          >
            <CheckCircle2 aria-hidden="true" className="mt-1 size-4 shrink-0" />
            <p>{notice}</p>
          </div>
        )}
        {notFound ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p className="font-medium">Người dùng không còn tồn tại.</p>
          </div>
        ) : (
          <>
            {query.isError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
              >
                <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <p>{query.error.message} Nhấn F5 để tải lại trang.</p>
              </div>
            )}
            {user && (
              <section className="surface-elevated relative space-y-6 overflow-hidden rounded-2xl border border-border/80 p-5 shadow-xl sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/35 to-transparent"
                />
                <dl className="grid gap-4 text-sm sm:grid-cols-2">
                  <div className="space-y-1 wrap-anywhere">
                    <dt className="text-xs text-muted-foreground">ID</dt>
                    <dd className="font-mono font-medium">#{user.id}</dd>
                  </div>
                  <div className="space-y-1 wrap-anywhere">
                    <dt className="text-xs text-muted-foreground">Họ tên</dt>
                    <dd className="font-medium text-foreground">
                      {user.fullName ?? "—"}
                    </dd>
                  </div>
                  <div className="space-y-1 wrap-anywhere">
                    <dt className="text-xs text-muted-foreground">Email</dt>
                    <dd className="font-medium text-foreground">{user.email}</dd>
                  </div>
                  <div className="space-y-1 wrap-anywhere">
                    <dt className="text-xs text-muted-foreground">Điện thoại</dt>
                    <dd className="font-medium tabular-nums">
                      {user.phone || "—"}
                    </dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-xs text-muted-foreground">Vai trò</dt>
                    <dd>
                      <span className="inline-flex rounded-full border border-border/80 bg-secondary/70 px-2.5 py-0.5 text-xs font-medium text-foreground">
                        {user.role}
                      </span>
                    </dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-xs text-muted-foreground">Trạng thái</dt>
                    <dd><UserStatusBadge status={user.status} /></dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-xs text-muted-foreground">
                      Phương thức đăng ký
                    </dt>
                    <dd>
                      <AuthProviderBadge provider={user.authProvider} verbose />
                    </dd>
                  </div>
                </dl>
                {user.id === snapshot.userId && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-secondary/40 p-3.5 text-xs text-muted-foreground">
                    <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                    <p>Đây là tài khoản đang đăng nhập. Không tự khóa hoặc tự đổi vai trò.</p>
                  </div>
                )}
                {user.status === "PENDING" && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-secondary/40 p-3.5 text-xs text-muted-foreground">
                    <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-400" />
                    <p>Tài khoản chờ xác thực. Màn hình này không phê duyệt hoặc mở khóa tài khoản PENDING.</p>
                  </div>
                )}
                {snapshot.role === "MANAGER" && user.role !== "CUSTOMER" && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-secondary/40 p-3.5 text-xs text-muted-foreground">
                    <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                    <p>MANAGER chỉ được khóa/mở tài khoản CUSTOMER.</p>
                  </div>
                )}
                <div className="flex flex-wrap gap-3 border-t border-border/60 pt-4">
                  <UserStatusAction
                    user={user}
                    snapshot={snapshot}
                    blocked={blocked || query.isFetching || query.isError}
                    onBlocked={() => setBlocked(true)}
                    onMissing={() => setMissing(true)}
                    onNotice={setNotice}
                  />
                  <UserRoleDialog
                    user={user}
                    snapshot={snapshot}
                    blocked={blocked || query.isFetching || query.isError}
                    onBlocked={() => setBlocked(true)}
                    onMissing={() => setMissing(true)}
                    onNotice={setNotice}
                  />
                </div>
                {blocked && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive"
                  >
                    <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                    <p>Đã khóa thao tác ghi trong lần mở trang này. Hãy đối chiếu kết quả máy chủ.</p>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </section>
    </PageTransition>
  );
}
