// The preview image of this site (lib/share-image.tsx), one per language.
// Drawn once, during the build (app/share-image/[file]/route.ts).
import type { Metadata } from "next";
import { translate, type Locale } from "./i18n";
import { SHARE_IMAGE_SIZE, renderShareImage, shareImageResponse, type ShareImage } from "./share-image";

export const SHARE_IMAGE_FILES = ["de.png", "en.png"];

export function siteShareImage(locale: Locale): ShareImage {
  const t = translate(locale);
  return {
    site: "Translate",
    title: t("Flowplan übersetzen", "Translate Flowplan"),
    text: t("Im Browser: Geprüfte Übersetzungen gehen als Pull Request zurück.", "In the browser: reviewed translations go back as pull requests."),
    meta: "translate.flowplan.org",
  };
}

export async function shareImageRoute(file: string) {
  if (!SHARE_IMAGE_FILES.includes(file)) return new Response("Not found", { status: 404 });
  return shareImageResponse(await renderShareImage(siteShareImage(file === "de.png" ? "de" : "en")));
}

// For the layout's metadata. A changed image needs a new number: messengers
// keep an image by its address.
export function shareMetadata(locale: Locale): Pick<Metadata, "openGraph" | "twitter"> {
  const url = `/share-image/${locale}.png?v=1`;
  const { site, title } = siteShareImage(locale);
  return {
    openGraph: {
      type: "website",
      siteName: "Flowplan Translate",
      locale: locale === "de" ? "de_DE" : "en_US",
      images: [{ url, ...SHARE_IMAGE_SIZE, alt: `Flowplan ${site}: ${title}` }],
    },
    twitter: { card: "summary_large_image", images: [url] },
  };
}
