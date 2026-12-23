import { api } from "@/shared/api/client";
import type {
    AuthResponse,
    ChangePasswordRequest,
    ForgotPasswordRequest,
    GoogleLoginRequest,
    LoginRequest,
    RegisterRequest,
    ResetPasswordRequest,
    SetPasswordRequest,
    UpdateProfileRequest,
    UserProfileResponse,
} from "./types";
import type { MessageResponse } from "@/shared/types/common"

// LOGIN
export async function login(
    payload: LoginRequest,
): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>(
        "/api/auth/login",
        payload,
        {
            headers: {
                "X-Skip-Auth": "1",
            },
        },
    )

    return response.data;
}

// GOOGLE LOGIN
export async function loginWithGoogle(
    payload: GoogleLoginRequest,
): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>(
        "/api/auth/google",
        payload,
        {
            headers: {
                "X-Skip-Auth": "1",
            },
        },
    )

    return response.data;
}

// PROFILE
export async function getMyProfile(
    signal?: AbortSignal,
    token?: string,
): Promise<UserProfileResponse> {
    const response = await api.get<UserProfileResponse>(
        "/api/users/me",
        {
            signal,
            meta: {
                authToken: token,
                noPublicRetry: true,
            },
        },
    )

    return response.data
}

// LOGOUT
export async function logout(
    token: string,
): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>(
        "/api/auth/logout",
        undefined,
        {
            meta: {
                authToken: token,
                noPublicRetry: true,
            },
        },
    )

    return response.data
}

// REGISTER
export async function registerAccount(
    payload: RegisterRequest,
): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>(
        "/api/auth/register",
        payload,
        {
            headers: {
                "X-Skip-Auth": "1",
            },
        },
    )

    return response.data
}

// RESEND VERIFICATION
export async function resendVerification(
    email: string,
): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>(
        "/api/auth/resend-verification",
        { email },
        {
            headers: {
                "X-Skip-Auth": "1",
            }
        }
    )

    return response.data;
}

// VERIFY EMAIL
export async function verifyEmail(
    token: string,
): Promise<AuthResponse> {
    const response = await api.get<AuthResponse>(
        "/api/auth/verify",
        {
            params: { token },
            headers: {
                "X-Skip-Auth": "1",
            },
        },
    )

    return response.data
}

// FORGOT PASWORD
export async function forgotPassword(
    payload: ForgotPasswordRequest,
): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>(
        "/api/auth/forgot-password",
        payload,
        { headers: { "X-Skip-Auth": "1" } },
    )
    return response.data
}

// RESET PASSWORD
export async function resetPassword(
    payload: ResetPasswordRequest,
): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>(
        "/api/auth/reset-password",
        payload,
        { headers: { "X-Skip-Auth": "1" } },
    )
    return response.data
}

export async function updateMyProfile(
    payload: UpdateProfileRequest,
    token: string,
): Promise<MessageResponse> {
    const response = await api.put<MessageResponse>(
        "/api/users/me",
        payload,
        {
            meta: {
                authToken: token,
                noPublicRetry: true,
            },
        },
    )

    return response.data
}

export async function changePassword(
    payload: ChangePasswordRequest,
    token: string,
): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>(
        "/api/users/change-password",
        payload,
        {
            meta: {
                authToken: token,
                noPublicRetry: true,
            },
        },
    )

    return response.data
}

export async function setPassword(
    payload: SetPasswordRequest,
    token: string,
): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>(
        "/api/users/set-password",
        payload,
        {
            meta: {
                authToken: token,
                noPublicRetry: true,
            },
        },
    )

    return response.data
}