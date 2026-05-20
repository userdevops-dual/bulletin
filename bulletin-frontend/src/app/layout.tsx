import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import AppLayout from "@/components/layout/AppLayout";
import { NotificationProvider } from "@/context/NotificationContext";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Bulletin — The Premium Social Network",
  description: "Next level social. Dark, fast, smart.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen`}
        style={{ backgroundColor: 'var(--bg)', color: 'var(--text-main)' }}>
        <ThemeProvider>
          <AuthProvider>
            <NotificationProvider>
              <AppLayout>
                {children}
              </AppLayout>
            </NotificationProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
