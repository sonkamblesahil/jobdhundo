import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JobDhundo.com — Find your next opportunity",
  description: "Curated jobs, internships and career opportunities.",
  openGraph: {
    title: "JobDhundo.com — Find your next opportunity",
    description: "Curated jobs, internships and career opportunities.",
  },
  other: {
    "google-adsense-account": "ca-pub-3708596612444604",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <meta name="google-adsense-account" content="ca-pub-3708596612444604" />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3708596612444604"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
