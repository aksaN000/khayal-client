"use client";

import { usePathname } from "next/navigation";

const APP_PAGES = ["/dashboard", "/messages"];

export default function HideOnAppPages({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (APP_PAGES.some((path) => pathname.startsWith(path))) return null;
  return children;
}
