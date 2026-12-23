import type { ID } from "@/shared/types/common"
import type { AuthProvider, Role, UserStatus } from "@/shared/types/enums"

export interface LoginRequest {
    email: string
    password: string
}

export interface GoogleLoginRequest {
    idToken: string
}

export interface RegisterRequest {
    email: string
    password: string
    confirmPassword: string
}

export interface ResendVerificationRequest {
    email: string
}

export interface ForgotPasswordRequest {
    email: string
}

export interface ResetPasswordRequest {
    token: string
    newPassword: string
    confirmPassword: string
}

export interface UserResponse {
    id: ID
    email: string
    fullName?: string | null
    status: UserStatus
    role: Role
    authProvider?: AuthProvider
    hasPassword?: boolean
    avatarUrl?: string | null
}

export interface AuthResponse {
    accessToken: string
    tokenType: "Bearer"
    user: UserResponse
}

export interface UserProfileResponse {
    id: ID
    fullName: string | null
    email: string
    phone: string | null
    authProvider?: AuthProvider
    hasPassword?: boolean
    avatarUrl?: string | null
}

export interface UpdateProfileRequest {
    fullName: string
    phone?: string
}

export interface ChangePasswordRequest {
    currentPassword: string
    newPassword: string
    confirmPassword: string
}

export interface SetPasswordRequest {
    newPassword: string
    confirmPassword: string
}
