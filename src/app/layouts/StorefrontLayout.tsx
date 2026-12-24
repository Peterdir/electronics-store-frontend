import { AnimatePresence } from "motion/react"
import { Outlet, useLocation } from "react-router"
import { StorefrontFooter } from "./StorefrontFooter"
import { StorefrontHeader } from "./StorefrontHeader"
import { ActiveReservationBanner } from "@/features/checkout/components/ActiveReservationBanner";
import { CompareTray } from "@/features/catalog/components/CompareTray";
import { useCompare } from "@/features/catalog/compare.store";
import { useCallback, useRef } from "react";


export function StorefrontLayout() {

    const hasCompare = useCompare((state) => state.compareIds.length > 0);
    const layoutRef = useRef<HTMLDivElement>(null);
    const updateCompareTrayHeight = useCallback((height: number) => {
        layoutRef.current?.style.setProperty("--compare-tray-height", `${height}px`);
    }, []);
    const { pathname } = useLocation();
    const showCompareTray = hasCompare && pathname !== "/compare";

    return (
        <div
            ref={layoutRef}
            className="relative isolate flex min-h-screen flex-col bg-background text-foreground"
            style={showCompareTray ? { paddingBottom: "var(--compare-tray-height, 120px)" } : undefined}
        >
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[420px]"
                style={{
                    background:
                        "radial-gradient(ellipse 65% 55% at 50% -10%, rgb(103 232 249 / 0.08), transparent 70%), " +
                        "radial-gradient(ellipse 45% 45% at 85% 5%, rgb(167 139 250 / 0.06), transparent 70%)",
                }}
            />

            <StorefrontHeader />

            <ActiveReservationBanner />

            <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
                <Outlet />
            </main>

            <StorefrontFooter />

            <AnimatePresence>
                {showCompareTray && (
                    <CompareTray
                        key="compare-tray"
                        onHeightChange={updateCompareTrayHeight}
                    />
                )}
            </AnimatePresence>
        </div>
    )
}
