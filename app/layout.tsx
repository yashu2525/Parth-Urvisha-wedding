import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yash & Yashvi | Wedding Invitation",
  description: "Join Yash and Yashvi as they celebrate their wedding on 7 December 2027.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
