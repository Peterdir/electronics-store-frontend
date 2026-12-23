import { z } from "zod"


export const loginSchema = z.object({
    email: z.email("Email không hợp lệ."),
    password: z.string().min(1, "Vui lòng nhập mật khẩu."),
})
export type LoginFormValues = z.infer<typeof loginSchema>


export const newPasswordSchema = z
    .string()
    .min(6, "Mật khẩu cần tối thiểu 6 ký tự.")
    .max(128, "Mật khẩu không được vượt quá 128 ký tự.")

export const registerSchema = z.object({
    email: z.email("Email không hợp lệ."),
    password: newPasswordSchema,
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu."),
}).refine(
    (values) => values.password === values.confirmPassword,
    {
        message: "Mật khẩu xác nhận không khớp.",
        path: ["confirmPassword"],
    },
)
export type RegisterFormValues = z.infer<typeof registerSchema>


export const forgotPasswordSchema = z.object({
    email: z.email("Email không hợp lệ."),
})
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>


export const resetPasswordSchema = z.object({
    newPassword: newPasswordSchema,
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu."),
}).refine(
    (values) => values.newPassword === values.confirmPassword,
    {
        message: "Mật khẩu xác nhận không khớp.",
        path: ["confirmPassword"],
    },
)
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>


export const profileSchema = z.object({
    fullName: z
        .string()
        .trim()
        .min(1, "Vui lòng nhập họ và tên."),

    phone: z
        .string()
        .trim()
        .refine(
            (value) =>
                value === "" ||
                /^(0|\+84)[0-9]{9}$/.test(value),
            "Số điện thoại phải có dạng 0912345678 hoặc +84912345678.",
        ),
})
export type ProfileFormValues = z.infer<typeof profileSchema>


export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại."),
    newPassword: newPasswordSchema,
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu."),
}).refine(
    (values) => values.newPassword === values.confirmPassword,
    {
        message: "Mật khẩu xác nhận không khớp.",
        path: ["confirmPassword"],
    },
)
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>


export const setPasswordSchema = z.object({
    newPassword: newPasswordSchema,
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu."),
}).refine(
    (values) => values.newPassword === values.confirmPassword,
    {
        message: "Mật khẩu xác nhận không khớp.",
        path: ["confirmPassword"],
    },
)
export type SetPasswordFormValues = z.infer<typeof setPasswordSchema>