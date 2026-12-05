import type { Metadata, Viewport } from "next";
import "./styles.css";
import { PwaRegister } from "./pwa-register";

export const metadata: Metadata = {
  title: "On-Call Manager | Team schedule",
  description: "A shared on-call schedule manager for technical teams.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "On-call" },
};
export const viewport: Viewport = { themeColor: "#f6f7f4", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><PwaRegister />{children}</body></html>;
}
