import type { Metadata, Viewport } from "next";
import { Header } from "@/components/Header";
import { getLogin } from "@/lib/auth";
import { isSupabaseMode } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  title: "KAERO ハブ",
  description: "株式会社KAERO 社内システムの入口（顧客・会社情報・進捗の共有）",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#162a4b", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { staff } = await getLogin();
  return (
    <html lang="ja">
      <body>
        {!isSupabaseMode && <div className="dummy-band">研修用のダミーデータで動いています（本物の顧客情報は入れないでください）</div>}
        {staff && <Header staff={staff} />}
        {children}
      </body>
    </html>
  );
}
