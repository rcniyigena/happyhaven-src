import { afterEach, expect, it, vi } from "vitest";
import { readSiteData } from "./site-data.server";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({ rpc: mocks.rpc, from: mocks.from }),
}));
afterEach(() => { vi.unstubAllEnvs(); vi.resetAllMocks(); });

it("returns saved page text and collections on a self-hosted server without a private key", async () => {
  vi.stubEnv("SUPABASE_URL", "https://example.test");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
  mocks.rpc.mockResolvedValue({ data: [{ key: "contact.hours", value: "Mon – Fri: 8AM – 5PM" }], error: null });
  const tables: Record<string, unknown[]> = {
    services: [{ id: "service", icon: "Briefcase", title: "Integrated Employment Services", body: "Staff description" }],
    gallery_photos: [{ id: "photo", url: "/media/gallery/photo.jpg", alt: "Staff photo" }],
    herald_issues: [{ id: "issue", title: "Consumer Handbook", subtitle: "2025", pdf_url: "/media/herald/handbook.pdf", cover_url: "/media/herald/cover.jpg" }],
  };
  mocks.from.mockImplementation((table: string) => ({ select: () => ({ order: async () => ({ data: tables[table], error: null }) }) }));
  const data = await readSiteData();
  expect(mocks.rpc).toHaveBeenCalledWith("get_public_site_content");
  expect(data.content["contact.hours"]).toBe("Mon – Fri: 8AM – 5PM");
  expect(data.services?.[0]?.title).toBe("Integrated Employment Services");
  expect(data.gallery?.[0]?.url).toBe("/media/gallery/photo.jpg");
  expect(data.herald?.[0]?.pdf_url).toBe("/media/herald/handbook.pdf");
});