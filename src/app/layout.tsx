import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Astra AI — Agent Workspace", description: "Streaming AI assistant and document workspace" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }