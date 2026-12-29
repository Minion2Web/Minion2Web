import { useCallback, useEffect, useState } from "react";

export type WorkbenchRoute =
  | { readonly kind: "frameworks" }
  | { readonly kind: "react-explorer" }
  | { readonly kind: "react-component"; readonly slug: string }
  | { readonly kind: "not-found"; readonly pathname: string };

export function parsePathname(pathname: string): WorkbenchRoute {
  const clean = pathname.replace(/\/+$/, "") || "/";

  if (clean === "/") {
    return { kind: "frameworks" };
  }

  if (clean === "/react") {
    return { kind: "react-explorer" };
  }

  if (clean.startsWith("/react/")) {
    const slug = clean.slice("/react/".length);
    if (slug && !slug.includes("/")) {
      return { kind: "react-component", slug };
    }
  }

  return { kind: "not-found", pathname: clean };
}

export function useWorkbenchRouter() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== "undefined" ? window.location.pathname : "/",
  );

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (typeof window === "undefined") {
      return;
    }
    if (window.location.pathname !== to) {
      window.history.pushState({}, "", to);
      setPathname(to);
    }
  }, []);

  return {
    pathname,
    route: parsePathname(pathname),
    navigate,
  };
}
