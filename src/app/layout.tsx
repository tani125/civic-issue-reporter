import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "next-themes";
import { LanguageProvider } from "@/hooks/use-language";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Civic Issue Reporter - Report and Resolve Community Problems",
  description: "AI-powered civic issue reporting system for citizens to report problems and authorities to manage and resolve them efficiently.",
  keywords: ["civic issues", "reporting system", "community problems", "AI verification", "government", "municipality"],
  authors: [{ name: "Civic Reporter Team" }],
  openGraph: {
    title: "Civic Issue Reporter",
    description: "AI-powered civic issue reporting and resolution system",
    url: "https://localhost:3000",
    siteName: "Civic Reporter",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Civic Issue Reporter",
    description: "AI-powered civic issue reporting and resolution system",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground transition-colors duration-300`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
        >
          <LanguageProvider>
            {children}
            <Toaster />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
