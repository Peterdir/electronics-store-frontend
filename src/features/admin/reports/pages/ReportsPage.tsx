import {
  AlertCircle,
  Calendar,
  FileSpreadsheet,
  LoaderCircle,
} from "lucide-react";
import { useState } from "react";
import { RequireRole } from "@/shared/auth/guards";
import { PERMISSIONS } from "@/shared/auth/permissions";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { AdminPageHeader } from "../../components/AdminPageHeader";
import { ExportReportButton } from "../components/ExportReportButton";
import { ReportDateRangeForm } from "../components/ReportDateRangeForm";
import { RevenueReportTable } from "../components/RevenueReportTable";
import {
  useReportsSession,
  useRevenueReport,
  type ReportsSession,
} from "../queries";
import type { ReportRange } from "../types";

export function ReportsPage() {
  const snapshot = useReportsSession();

  return (
    <RequireRole roles={PERMISSIONS["report.view"]}>
      {snapshot && (
        <ReportsContent
          key={`${snapshot.userId}:${snapshot.role}:${snapshot.token}`}
          snapshot={snapshot}
        />
      )}
    </RequireRole>
  );
}

function ReportsContent({ snapshot }: { snapshot: ReportsSession }) {
  const [submittedRange, setSubmittedRange] = useState<ReportRange | null>(
    null,
  );
  const query = useRevenueReport(submittedRange, snapshot);
  const report = query.data;

  return (
    <PageTransition>
      <div className="space-y-6">
        <AdminPageHeader
          title="Báo cáo doanh thu"
          description="Xem trước doanh thu theo khoảng ngày và xuất báo cáo CSV."
        />

        <ReportDateRangeForm onPreview={setSubmittedRange} />

        {!submittedRange ? (
          <div className="surface-elevated flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/80 p-10 text-center">
            <span
              aria-hidden="true"
              className="flex size-12 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary"
            >
              <FileSpreadsheet className="size-6" />
            </span>
            <p className="text-sm text-muted-foreground">
              Chọn khoảng ngày và bấm Xem trước để tải báo cáo.
            </p>
          </div>
        ) : (
          <section
            className="space-y-4"
            aria-label="Kết quả báo cáo"
            aria-busy={query.isFetching}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-foreground">
                <Calendar aria-hidden="true" className="size-4 text-primary" />
                <span>
                  Khoảng báo cáo đã gửi: {submittedRange.startDate} →{" "}
                  {submittedRange.endDate}
                </span>
              </h2>

              {report && (
                <ExportReportButton
                  key={`${submittedRange.startDate}:${submittedRange.endDate}`}
                  range={submittedRange}
                  snapshot={snapshot}
                  disabled={query.isFetching || query.isError}
                />
              )}
            </div>

            {query.isPending && (
              <div className="space-y-4">
                <p role="status" className="sr-only">
                  Đang tải báo cáo…
                </p>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {[0, 1, 2].map((index) => (
                    <SkeletonBlock
                      key={index}
                      className="h-24 w-full rounded-2xl"
                    />
                  ))}
                </div>
                <SkeletonBlock className="h-64 w-full rounded-2xl" />
              </div>
            )}

            {query.isError && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
              >
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <span>
                  {query.error.message}{" "}
                  {report
                    ? "Số liệu dưới đây là dữ liệu đã tải trước đó. "
                    : ""}
                  Nhấn F5 để tải lại trang rồi chọn khoảng ngày; nếu bị từ chối
                  quyền, hãy đăng nhập lại bằng tài khoản phù hợp.
                </span>
              </p>
            )}

            {report && (
              <>
                {query.isFetching && (
                  <p
                    role="status"
                    className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground"
                  >
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-3.5 motion-safe:animate-spin"
                    />
                    <span>Đang cập nhật báo cáo…</span>
                  </p>
                )}
                <RevenueReportTable report={report} />
              </>
            )}
          </section>
        )}
      </div>
    </PageTransition>
  );
}
