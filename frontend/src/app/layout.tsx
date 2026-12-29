import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth/AuthContext";

export const metadata: Metadata = {
  title: "FinDash | AI Financial Decision Support System",
  description:
    "Personal Financial Portfolio Management, Deterministic Modern Portfolio Theory Analytics, and FinBERT-Grounded AI Decision Support",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" style={{ colorScheme: "light" }}>
      <body className="antialiased min-h-screen bg-[#FBFBFA] text-[#0A0A0B] selection:bg-[#0A0A0B] selection:text-white">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
