import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "个人职业天赋说明书",
  description: "一个更懂你的、完全不同的 AI 天赋测试",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}