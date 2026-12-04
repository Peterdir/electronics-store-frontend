import { Outlet, ScrollRestoration } from "react-router";

export function NavigationLayout() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  );
}
