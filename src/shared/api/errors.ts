import axios from 'axios';

export interface ApiErrorBody {
    timestamp?: string;
    status?: number;
    error?: string;
    message?: string;
    validationErrors?: Record<string, string>;
    issues?: unknown[];
}

export class ApiError extends Error {
    readonly status: number;
    readonly code: string | undefined;
    readonly fieldErrors: Record<string, string> | undefined;
    readonly issues: unknown[] | undefined;

    constructor(
        status: number,
        message: string,
        code?: string,
        fieldErrors?: Record<string, string>,
        issues?: unknown[],
    ) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
        this.fieldErrors = fieldErrors;
        this.issues = issues;
    }

    get isValidation(): boolean {
        return Boolean(
            this.fieldErrors && Object.keys(this.fieldErrors).length > 0
        );
    }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function normalizeError(err: unknown): Promise<ApiError> {

    if (!axios.isAxiosError(err)) {
        return new ApiError(0, "Đã có lỗi xảy ra. Vui lòng thử lại sau.");
    }

    if (!err.response) {
        const timedOut = err.code === "ECONNABORTED" || err.code === "ETIMEDOUT";
        return new ApiError(0, timedOut
            ? "Máy chủ phản hồi quá lâu. Vui lòng thử lại sau."
            : "Không thể kết nối đến cửa hàng. Vui lòng kiểm tra kết nối mạng và thử lại.");
    }

    const { status } = err.response;

    if (status === 502 || status === 503) {
        return new ApiError(status, "Cửa hàng đang tạm thời gián đoạn. Vui lòng thử lại sau ít phút.");
    }
    if (status === 408 || status === 504) {
        return new ApiError(status, "Máy chủ phản hồi quá lâu. Vui lòng thử lại sau.");
    }

    let data: unknown = err.response.data;

    if (data instanceof Blob) {
        const text = await data.text();
        try {
            data = JSON.parse(text);
        } catch {
            data = text.trim().startsWith("<") ? undefined : text.trim().slice(0, 500) || undefined;
        }
    }

    const body = isRecord(data) ? (data as ApiErrorBody) : undefined;
    const responseMessage = typeof data === "string" ? data : undefined;

    const fallbackMessages: Record<number, string> = {
        400: "Yêu cầu không hợp lệ.",
        401: "Phiên đăng nhập đã hết hạn.",
        403: "Bạn không có quyền thực hiện thao tác này.",
        404: "Không tìm thấy dữ liệu.",
        500: "Đã có lỗi xảy ra. Vui lòng thử lại sau.",
    };

    return new ApiError(
        status,
        body?.message || responseMessage || fallbackMessages[status] || "Không thể thực hiện yêu cầu. Vui lòng thử lại sau.",
        body?.error,
        body?.validationErrors,
        Array.isArray(body?.issues) ? body.issues : undefined,
    );
}
