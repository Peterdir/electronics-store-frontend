import { QueryClientProvider } from "@tanstack/react-query";
import { LazyMotion, MotionConfig } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { queryClient } from "../shared/api/queryClient";
import { Toaster, toast } from "sonner";
import { authEvents } from "@/shared/auth/auth.events";
import { startSessionLifecycle } from "../shared/auth/session.lifecycle";
import { useSession } from "@/shared/auth/session.store";
import { EASE_OUT_EXPO, MOTION_DURATION } from "@/shared/motion/presets";

const SESSION_EXPIRED_TOAST_ID = "session-expired";

const loadMotionFeatures = () =>
    import("@/shared/motion/features").then((mod) => mod.default);

interface AppProvidersProps {
    children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
    useEffect(() => {
        const unsubscribeEvents = authEvents.subscribe((event) => {
            if (event.type === "session-expiring") {
                toast.warning(
                    "Phiên đăng nhập sẽ hết hạn trong khoảng 1 phút. Hãy lưu lại thao tác.",
                );
            }

            if (
                event.type === "session-cleared" &&
                event.reason === "expired"
            ) {
                toast.error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.", {
                    id: SESSION_EXPIRED_TOAST_ID,
                    duration: 2000,
                });
            }

            if (
                event.type === "session-cleared" &&
                event.reason === "locked"
            ) {
                toast.error(
                    "Tài khoản đã bị khóa. Vui lòng liên hệ hỗ trợ.",
                    {
                        id: "session-locked",
                        duration: 4000,
                    },
                );
            }
        });

        const unsubscribeSession = useSession.subscribe((state, previousState) => {
            if (state.token && state.token !== previousState.token) {
                toast.dismiss(SESSION_EXPIRED_TOAST_ID);
                toast.dismiss("session-locked");
            }
        });

        const stopSessionLifecycle = startSessionLifecycle();

        return () => {
            unsubscribeEvents();
            unsubscribeSession();
            stopSessionLifecycle();
        };
    }, []);

    return (
        <QueryClientProvider client={queryClient}>
            <LazyMotion features={loadMotionFeatures}>
                <MotionConfig
                    reducedMotion="user"
                    transition={{
                        duration: MOTION_DURATION.base,
                        ease: EASE_OUT_EXPO,
                    }}
                >
                    {children}
                </MotionConfig>
            </LazyMotion>
            <Toaster
                position="top-right"
                theme="dark"
                richColors
                toastOptions={{
                    style: {
                        background: "var(--surface-glass)",
                        backdropFilter: "blur(14px)",
                        borderColor: "var(--border)",
                        boxShadow: "inset 0 1px 0 var(--hairline-highlight), 0 14px 32px -12px rgb(0 0 0 / 0.6)",
                    },
                }}
            />
        </QueryClientProvider>
    )
}
