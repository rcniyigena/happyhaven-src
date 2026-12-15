/**
 * Photos, PDFs and the welcome video live in Lovable's storage and are referenced
 * by a path such as `/__l5e/assets-v1/<id>/<file>`. On Lovable's own hosting that
 * path is served by the same origin, so no prefix is needed.
 *
 * When the site is served from somewhere else (AWS, cPanel, …) set
 * VITE_ASSET_ORIGIN at build time to the origin that can serve those paths —
 * for example the published Lovable address, or an S3/CloudFront URL once the
 * files have been copied there.
 */
const ORIGIN = (import.meta.env["VITE_ASSET_ORIGIN"] as string | undefined) ?? "";

export const assetUrl = (path: string): string =>
  ORIGIN && path.startsWith("/") ? `${ORIGIN.replace(/\/+$/, "")}${path}` : path;
