import { createServerFn } from "@tanstack/react-start";
import { readSiteData } from "./site-data.server";
import type { SiteData } from "./site-data";

export type { SiteData, SiteIssue, SitePhoto, SiteService } from "./site-data";

/** Public read of editable content, with nulls left for built-in fallbacks when it cannot be reached. */
export const getSiteData = createServerFn({ method: "GET" }).handler(async (): Promise<SiteData> => readSiteData());
