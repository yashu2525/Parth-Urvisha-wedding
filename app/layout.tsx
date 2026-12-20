import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Parth & Urvisha | Wedding Invitation",
  description: "Join Parth and Urvisha as they celebrate their wedding on 18 January 2027.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
