import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import { kk } from "@/lib/i18n/kk";
import { LangProvider } from "@/lib/i18n";
import { DEFAULT_LANG, LANG_COOKIE } from "@/lib/i18n/config";
import { ru } from "@/lib/i18n/ru";
import { OG_IMAGE, SITE_URL } from "@/lib/site";
import "./globals.css";

// cyrillic-ext обязателен для казахских букв Ә Ғ Қ Ң Ө Ұ Ү Һ І
const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

/**
 * Сайт собирается как статический HTML (GitHub Pages), поэтому язык нельзя прочитать из cookie на сервере.
 * HTML строится на языке по умолчанию (RU), а сохранённый выбор посетителя применяется в браузере:
 * inline-скрипт ниже сразу выставляет <html lang>, LangProvider переключает тексты.
 */
const lang = DEFAULT_LANG;

const langBootstrap = `(function(){var d=document.documentElement;d.classList.add('js');try{var m=document.cookie.match(/(?:^|; )${LANG_COOKIE}=(kk|ru)/);var l=m?m[1]:localStorage.getItem('${LANG_COOKIE}');if(l==='kk'||l==='ru')d.lang=l;}catch(e){}})()`;

export function generateMetadata(): Metadata {
  const d = lang === "kk" ? kk : ru;
  const other = lang === "kk" ? ru : kk;
  return {
    metadataBase: new URL(SITE_URL),
    title: d.meta.title,
    description: d.meta.description,
    applicationName: "Алёнушка",
    keywords: [
      "Алёнушка",
      "детский сад Алёнушка",
      "ясли-сад Өрікті",
      "детский сад Орикти",
      "детский сад Енбекшиказахский район",
      "балабақша Өрікті",
      "Алёнушка балабақшасы",
      "бөбекжай-балабақша",
    ],
    formatDetection: { telephone: false, address: false, email: false },
    alternates: { canonical: "/" },
    openGraph: {
      title: d.meta.title,
      description: d.meta.description,
      siteName: lang === "kk" ? "«Алёнушка» бөбекжай-балабақшасы" : "Детский ясли-сад «Алёнушка»",
      locale: lang === "kk" ? "kk_KZ" : "ru_RU",
      alternateLocale: [lang === "kk" ? "ru_RU" : "kk_KZ"],
      type: "website",
      url: "/",
      images: [{ url: OG_IMAGE.path, width: OG_IMAGE.width, height: OG_IMAGE.height, alt: OG_IMAGE.alt, type: "image/png" }],
    },
    twitter: { card: "summary_large_image", title: d.meta.title, description: d.meta.description, images: [OG_IMAGE.path] },
    robots: { index: true, follow: true },
    // Запрещаем Google Chrome автоматически переводить страницу: у сайта есть свои RU/KZ тексты.
    other: { google: "notranslate", [`description:${lang === "kk" ? "ru" : "kk"}`]: other.meta.description },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "only light",
  themeColor: "#fffdf9",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang={lang}
      translate="no"
      className={`${nunito.variable} notranslate antialiased`}
      style={{ colorScheme: "only light" }}
      suppressHydrationWarning
    >
      <head>
        {/* Анимации появления включаются только при работающем JS; здесь же восстанавливается язык */}
        <script dangerouslySetInnerHTML={{ __html: langBootstrap }} />
      </head>
      <body translate="no">
        <LangProvider initial={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
