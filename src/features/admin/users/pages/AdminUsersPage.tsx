import { AlertCircle, ArrowUpRight, LoaderCircle, RotateCcw, Search } from "lucide-react";
import { useEffect, useState, type SubmitEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { AuthProviderBadge } from "@/features/auth/components/AuthProviderBadge";
import { RequireRole } from "@/shared/auth/guards";
import { PERMISSIONS } from "@/shared/auth/permissions";
import { Pagination } from "@/shared/components/Pagination";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { AdminPageHeader } from "../../components/AdminPageHeader";
import { DataTable, type DataTableColumn } from "../../components/DataTable";
import { UserStatusBadge } from "../components/UserStatusBadge";
import { parseUserFilters, serializeUserFilters, USER_PAGE_SIZES } from "../filters";
import { useAdminUsers, useUsersSession, type UsersSession } from "../queries";
import type { AdminUser, UserFilters } from "../types";

export function AdminUsersPage() {
  const snapshot = useUsersSession();
  return (
    <RequireRole roles={PERMISSIONS["user.view"]}>
      {snapshot && (
        <UsersContent
          key={`${snapshot.userId}:${snapshot.role}:${snapshot.token}`}
          snapshot={snapshot}
        />
      )}
    </RequireRole>
  );
}

function UsersContent({ snapshot }: { snapshot: UsersSession }) {
  const [search, setSearch] = useSearchParams();
  const filters = parseUserFilters(search);
  const canonicalSearch = serializeUserFilters(filters).toString();
  const query = useAdminUsers(filters, snapshot);

  useEffect(() => {
    if (search.toString() !== canonicalSearch) setSearch(canonicalSearch, { replace: true });
  }, [search, canonicalSearch, setSearch]);

  useEffect(() => {
    if (query.data && !query.isFetching && !query.isError && filters.page > Math.max(1, query.data.totalPages)) {
      setSearch(serializeUserFilters({
        keyword: filters.keyword,
        size: filters.size,
        page: Math.max(1, query.data.totalPages),
      }), { replace: true });
    }
  }, [query.data, query.isFetching, query.isError, filters.page, filters.keyword, filters.size, setSearch]);

  function changeFilters(patch: Partial<UserFilters>) {
    setSearch(serializeUserFilters({ ...filters, ...patch }));
  }

  const columns: DataTableColumn<AdminUser, never>[] = [
    {
      id: "id",
      header: "ID",
      cell: (user) => (
        <span className="font-mono text-xs font-medium text-muted-foreground">
          #{user.id}
        </span>
      ),
    },
    {
      id: "name",
      header: "Họ tên",
      align: "center",
      cell: (user) => (
        <span className="font-medium text-foreground">
          {user.fullName ?? "—"}
        </span>
      ),
    },
    {
      id: "email",
      header: "Email",
      align: "left",
      cell: (user) => (
        <span className="text-sm text-muted-foreground wrap-anywhere">
          {user.email}
        </span>
      ),
    },
    {
      id: "phone",
      header: "Điện thoại",
      cell: (user) => (
        <span className="tabular-nums">{user.phone || "—"}</span>
      ),
    },
    {
      id: "role",
      header: "Vai trò",
      cell: (user) => (
        <span className="inline-flex rounded-full border border-border/80 bg-secondary/70 px-2.5 py-0.5 text-xs font-medium text-foreground">
          {user.role}
        </span>
      ),
    },
    {
      id: "authProvider",
      header: "Nguồn",
      cell: (user) => <AuthProviderBadge provider={user.authProvider} />,
    },
    {
      id: "status",
      header: "Trạng thái",
      cell: (user) => <UserStatusBadge status={user.status} />,
    },
    {
      id: "detail",
      header: "Thao tác",
      cell: (user) => (
        <Link
          className="inline-flex items-center gap-1 rounded-xl border border-border/80 bg-background/60 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
          to={`/admin/users/${user.id}`}
        >
          <span>Xem chi tiết</span>
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </Link>
      ),
    },
  ];

  return (
    <PageTransition>
      <section className="space-y-6">
        <AdminPageHeader
          title="Quản lý người dùng"
          description="Tìm kiếm theo họ tên hoặc email và quản lý vai trò, trạng thái tài khoản."
        />
        <UsersSearchForm key={canonicalSearch} keyword={filters.keyword} onApply={(keyword) => changeFilters({ keyword, page: 1 })} />
        <div className="flex flex-wrap items-center justify-between gap-4">
          {query.data ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              {query.isFetching && (
                <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin text-primary" />
              )}
              <span>
                {query.data.totalItems} người dùng • Trang {filters.page}
                {query.isFetching ? " • Đang cập nhật…" : ""}
              </span>
            </p>
          ) : (
            <span />
          )}
          <label className="flex items-center gap-3 text-sm font-medium text-foreground">
            <span>Số dòng mỗi trang</span>
            <select
              value={filters.size}
              onChange={(event) => changeFilters({ size: Number(event.target.value), page: 1 })}
              className="form-control w-auto min-w-24"
            >
              {USER_PAGE_SIZES.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </label>
        </div>
        {query.isPending && (
          <div className="space-y-3">
            <p role="status" className="sr-only">Đang tải người dùng…</p>
            {Array.from({ length: 4 }, (_, index) => (
              <SkeletonBlock key={index} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        )}
        {query.isError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p>{query.error.message} Nhấn F5 để tải lại trang.</p>
          </div>
        )}
        {query.data && (
          <>
            <DataTable
              caption="Danh sách người dùng"
              columns={columns}
              rows={query.data.items}
              rowKey={(user) => user.id}
              emptyMessage="Không có người dùng phù hợp."
            />
            <Pagination
              currentPage={filters.page}
              totalPages={query.data.totalPages}
              isFetching={query.isFetching}
              onPageChange={(page) => changeFilters({ page })}
            />
          </>
        )}
      </section>
    </PageTransition>
  );
}

function UsersSearchForm({ keyword, onApply }: { keyword: string; onApply: (keyword: string) => void }) {
  const [draft, setDraft] = useState(keyword);

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply(draft.trim());
  }

  return (
    <form
      onSubmit={submit}
      className="surface-elevated flex flex-wrap items-end gap-4 rounded-2xl border border-border/80 p-4 shadow-md sm:p-5"
    >
      <label className="grid min-w-48 flex-1 gap-2 text-sm font-medium text-foreground">
        <span className="block">Tìm theo họ tên hoặc email</span>
        <input
          type="search"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Nhập họ tên hoặc email…"
          className="form-control"
        />
      </label>
      <Button type="submit" className="btn-sheen h-11 min-h-11 gap-1.5 rounded-xl px-4">
        <Search aria-hidden="true" className="size-3.5" />
        <span>Tìm kiếm</span>
      </Button>
      <Button
        type="button"
        variant="outline"
        className="h-11 min-h-11 gap-1.5 rounded-xl px-4"
        onClick={() => { setDraft(""); onApply(""); }}
      >
        <RotateCcw aria-hidden="true" className="size-3.5" />
        <span>Xóa bộ lọc</span>
      </Button>
    </form>
  );
}
