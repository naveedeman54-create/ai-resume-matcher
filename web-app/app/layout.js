import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ToastProvider";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata = {
  title: "AI Resume-to-Job Matcher",
  description:
    "Match your resume against job descriptions with LightGBM + MiniLM semantic scoring, skill gap analysis, Gemini bullet rewrites, and application tracking.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={jakarta.className}>
      <body className="min-h-screen bg-[#F5F7F8] text-[#024944]">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
