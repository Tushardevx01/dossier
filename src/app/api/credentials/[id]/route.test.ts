// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  deleteCredential,
  getCredentialById,
} from "@/server/repositories/credentials";
import { checkRateLimit } from "@/server/security/rateLimit";
import { deleteFromR2 } from "@/server/storage/r2";
import { DELETE, GET } from "./route";
import { GET as downloadGET } from "./download/route";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/server/security/auth", () => ({
  validateAdminRequest: vi.fn(async () => ({ authorized: true })),
}));
vi.mock("@/server/security/rateLimit", () => ({
  checkRateLimit: vi.fn(),
  createRateLimitKey: vi.fn(() => "test"),
}));
vi.mock("@/server/repositories/credentials", () => ({
  getCredentialById: vi.fn(),
  updateCredential: vi.fn(),
  deleteCredential: vi.fn(),
}));
vi.mock("@/server/storage/r2", () => ({
  isR2Configured: vi.fn(() => true),
  uploadToR2: vi.fn(),
  deleteFromR2: vi.fn(),
  getR2Object: vi.fn(),
  extractR2Key: vi.fn(() => ""),
}));

describe("single credential API routes", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(checkRateLimit).mockResolvedValue({
      allowed: true,
      remaining: 59,
      retryAfterSeconds: 60,
    });
  });

  it("rate limits GET /api/credentials/:id", async () => {
    vi.mocked(checkRateLimit).mockResolvedValue({
      allowed: false,
      remaining: 0,
      retryAfterSeconds: 15,
    });

    const response = await GET(
      new NextRequest("https://example.com/api/credentials/1"),
      { params: Promise.resolve({ id: "1" }) },
    );

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("15");
    const body = await response.json();
    expect(body.error.code).toBe("RATE_LIMITED");
  });

  it("rate limits GET /api/credentials/:id/download", async () => {
    vi.mocked(checkRateLimit).mockResolvedValue({
      allowed: false,
      remaining: 0,
      retryAfterSeconds: 20,
    });

    const response = await downloadGET(
      new NextRequest("https://example.com/api/credentials/1/download"),
      { params: Promise.resolve({ id: "1" }) },
    );

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("20");
    const body = await response.json();
    expect(body.error.code).toBe("RATE_LIMITED");
  });

  it("does not emit bogus empty-key R2 warning when deleting an external URL credential", async () => {
    vi.mocked(getCredentialById).mockResolvedValue({
      id: 7,
      title: "External Cert",
      slug: "external-cert",
      issuer: "Oracle",
      issueDate: new Date("2026-01-01"),
      objectLink: "https://external.example.com/cert.pdf",
      credentialLink: null,
      description: null,
      createdAt: new Date("2026-01-01"),
      updatedAt: new Date("2026-01-01"),
    });
    vi.mocked(deleteCredential).mockResolvedValue(null);
    vi.mocked(deleteFromR2).mockResolvedValue({ success: false, key: "" });

    const response = await DELETE(
      new NextRequest("https://example.com/api/credentials/7", {
        method: "DELETE",
      }),
      { params: Promise.resolve({ id: "7" }) },
    );

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.warnings).toBeUndefined();
  });
});
