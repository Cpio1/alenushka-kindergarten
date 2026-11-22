import type { NextConfig } from "next";

/**
 * Статический сайт для GitHub Pages (папка `out/`, без Node.js-сервера).
 *
 * BASE_PATH — подпуть, по которому открывается сайт:
 *   • https://cpio1.github.io/alenushka-kindergarten/ → "/alenushka-kindergarten" (по умолчанию для сборки);
 *   • собственный домен (например, alenushka.edu.kz)   → "" (пустая строка).
 * В GitHub Actions значение подставляется автоматически из настроек Pages
 * (actions/configure-pages), поэтому после подключения домена ничего менять не нужно.
 *
 * SITE_URL — полный адрес сайта для SEO (canonical, Open Graph, sitemap, robots).
 */
const REPO_BASE_PATH = "/alenushka-kindergarten";
const isDev = process.env.NODE_ENV !== "production";

const normalizeBasePath = (value: string) => {
  const trimmed = value.trim().replace(/\/+$/, "");
  return trimmed && !trimmed.startsWith("/") ? `/${trimmed}` : trimmed;
};

const basePath = normalizeBasePath(process.env.BASE_PATH ?? (isDev ? "" : REPO_BASE_PATH));
const siteUrl = (process.env.SITE_URL ?? `https://cpio1.github.io${basePath}`).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  // Значения встраиваются в код при сборке — используются в src/lib/site.ts и src/lib/media.ts.
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_SITE_URL: siteUrl,
  },
  poweredByHeader: false,
  images: {
    // На GitHub Pages нет сервера для оптимизации: отдаём исходные файлы из public/.
    unoptimized: true,
    // Компоненты передают quality={70|80} — оставляем список разрешённых значений.
    qualities: [70, 80],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
