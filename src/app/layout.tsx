import type { Metadata } from "next";
import { Mulish } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const mulish = Mulish({
  variable: "--font-mulish",
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "ЮрДокумент — Создание юридических документов онлайн",
  description:
    "Веб-сервис для быстрого создания юридических документов: договоры, заявления, соглашения. 11 шаблонов на основе ГК РФ, ТК РФ и ГПК РФ.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${mulish.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col text-[var(--foreground)]">
        <header className="sticky top-0 z-50 glass-strong border-b border-white/[0.06]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative">
                <div className="absolute -inset-1 bg-indigo-500/20 rounded-xl blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                <img
                  src="/favicon.png"
                  alt="ЮрДокумент"
                  className="relative w-9 h-9 rounded-lg shadow-lg shadow-indigo-500/20"
                />
              </div>
              <span className="text-lg font-semibold text-white/90 group-hover:text-white transition-colors">
                ЮрДокумент
              </span>
            </Link>
            <nav className="flex items-center gap-2 text-sm">
              <Link
                href="/check"
                className="text-white/80 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] px-3 sm:px-4 py-1.5 rounded-lg font-medium transition-all hover:border-white/[0.15] text-xs sm:text-sm"
              >
                Проверить документ
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-white/[0.06] py-6 mt-auto">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col items-center gap-3">
            <p className="text-xs text-white/25 text-center leading-relaxed max-w-xl">
              Материалы Сервиса носят информационно-справочный характер и не являются юридической консультацией.
              Оператор не несёт ответственности за последствия использования документов.
            </p>
            <div className="flex items-center gap-4 text-xs">
              <p className="text-white/30">
                &copy; {new Date().getFullYear()} ЮрДокумент
              </p>
              <span className="text-white/15">·</span>
              <Link href="/disclaimer" className="text-indigo-400/50 hover:text-indigo-400 transition-colors">
                Отказ от ответственности
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
