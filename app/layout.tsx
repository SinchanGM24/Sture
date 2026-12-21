import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "STURE — A little closer to the wild", description: "An outdoor journal inspired by the mountains, trails and wild places of Indonesia.", other: { "page-type": "product", "site-kind": "other" } };
export default function RootLayout({children}:{children: React.ReactNode}) { return <html lang="en" data-type="product"><body>{children}</body></html>; }
