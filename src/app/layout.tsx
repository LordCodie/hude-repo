import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HuDe",
  description: "Peer tutoring and coding solutions for WeThinkCode_ students",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
