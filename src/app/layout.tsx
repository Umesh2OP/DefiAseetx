import "./globals.css";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Toaster } from "react-hot-toast";
import { WalletProvider } from "@/providers/WalletProvider";



export const metadata: Metadata = {
 title: "DeFiStockX",
 description: "Web3 fractional stock trading with AI insights",
};

export default function RootLayout({
  
 children,
}: {
 children: React.ReactNode;
}) {

 return (
  <html lang="en">
 <body className="bg-black text-white">
  <WalletProvider>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-grow pt-16">{children}</main>
                  <Toaster position="top-right" toastOptions={{ duration: 4000 }} />

          <Footer />
        </div>
        </WalletProvider>
 </body>
 </html>
 );
}