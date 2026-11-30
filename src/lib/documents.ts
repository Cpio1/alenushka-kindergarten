import { localDocuments } from "./media";
import { withBasePath } from "./site";

/**
 * Официальные документы детского сада.
 *
 * Два способа добавить документ:
 *
 * 1) Положить файл в `public/documents/` — он появится автоматически
 *    (название берётся из имени файла). Чтобы задать красивое название и категорию,
 *    опишите файл в `manualDocuments` с тем же путём `url: "/documents/<имя файла>"`.
 *
 * 2) Ссылка на Google Drive или другой сервис:
 *    {
 *      id: "license",
 *      category: "license",
 *      title: { ru: "Лицензия", kk: "Лицензия" },
 *      url: "https://drive.google.com/file/d/<ID>/view",
 *      source: "drive",
 *    }
 *    Для Google Drive кнопка «Скачать» строится автоматически.
 *
 * 3) Отдельный файл из Облака Mail.ru — публичная ссылка на файл
 *    (в облаке: «Поделиться» → «Доступ по ссылке»):
 *    {
 *      id: "license",
 *      category: "license",
 *      title: { ru: "<точное название документа>", kk: "<точное название документа>" },
 *      url: "https://cloud.mail.ru/public/XXXX/YYYYYYY",
 *      source: "link",
 *    }
 *
 * Локальные файлы, которых нет в public/documents, на сайте не показываются —
 * поэтому неработающих ссылок не бывает.
 */

/**
 * Публичная папка с документами в Облаке Mail.ru.
 *
 * Укажите ссылку вида "https://cloud.mail.ru/public/XXXX/YYYYYYY"
 * (в облаке: папка → «Поделиться» → «Доступ по ссылке»).
 * Ссылки на личное облако (cloud.mail.ru/home/...) другим посетителям недоступны,
 * поэтому они игнорируются — кнопка появится только для публичной ссылки.
 */
const DOCUMENTS_FOLDER_URL: string | null = "https://cloud.mail.ru/public/UYeB/oYG9kH7s1";

const isPublicMailRu = (url: string | null): url is string => !!url && /^https:\/\/cloud\.mail\.ru\/public\/[^\s]+$/.test(url);

/** Публичная папка с документами (или null, если ссылка ещё не предоставлена). */
export const documentsFolderUrl: string | null = isPublicMailRu(DOCUMENTS_FOLDER_URL) ? DOCUMENTS_FOLDER_URL : null;
export type DocumentCategory = "license" | "organization" | "founding" | "other";
export type DocumentSource = "local" | "drive" | "link";

export type DocumentItem = {
  id: string;
  category: DocumentCategory;
  title: { ru: string; kk: string };
  url: string;
  source: DocumentSource;
  /** Прямая ссылка для скачивания (необязательно). */
  downloadUrl?: string;
  /** Формат для подписи: PDF, DOCX, JPG… */
  format?: string;
  size?: number;
};

const manualDocuments: DocumentItem[] = [];

const ext = (name: string) => (name.split(".").pop() ?? "").toUpperCase();
const prettify = (name: string) => decodeURIComponent(name).replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();

function driveDownload(url: string) {
  const id = url.match(/\/d\/([^/]+)/)?.[1] ?? new URL(url).searchParams.get("id");
  return id ? `https://drive.google.com/uc?export=download&id=${id}` : undefined;
}

function build(): DocumentItem[] {
  const localSrc = new Set(localDocuments.map((d) => decodeURIComponent(d.src)));
  // Локальные пути ("/documents/…") дополняем basePath, ссылки на Drive и другие сайты не трогаем.
  const manual = manualDocuments
    .map((d) => (d.source === "local" ? { ...d, url: withBasePath(d.url), downloadUrl: d.downloadUrl && withBasePath(d.downloadUrl) } : d))
    .filter((d) => d.source !== "local" || localSrc.has(decodeURIComponent(d.url)))
    .map((d) => {
      const local = localDocuments.find((l) => decodeURIComponent(l.src) === decodeURIComponent(d.url));
      return {
        ...d,
        format: d.format ?? (d.source === "local" ? ext(d.url) : undefined),
        size: d.size ?? local?.size,
        downloadUrl: d.downloadUrl ?? (d.source === "local" ? d.url : d.source === "drive" ? driveDownload(d.url) : undefined),
      };
    });
  const described = new Set(manual.filter((d) => d.source === "local").map((d) => decodeURIComponent(d.url)));
  const auto: DocumentItem[] = localDocuments
    .filter((l) => !described.has(decodeURIComponent(l.src)))
    .map((l) => ({
      id: l.name,
      category: "other",
      title: { ru: prettify(l.name), kk: prettify(l.name) },
      url: l.src,
      source: "local",
      downloadUrl: l.src,
      format: ext(l.name),
      size: l.size,
    }));
  return [...manual, ...auto];
}

export const documents: DocumentItem[] = build();
