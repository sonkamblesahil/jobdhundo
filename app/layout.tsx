import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JobDhundo.com — Find your next opportunity",
  description: "Curated jobs, internships and career opportunities.",
  openGraph: {
    title: "JobDhundo.com — Find your next opportunity",
    description: "Curated jobs, internships and career opportunities.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
