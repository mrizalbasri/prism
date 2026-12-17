import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { sign } from "jsonwebtoken";
import { config, proxy } from "@/proxy";

const TEST_SECRET = "dev-secret-key-for-local-testing";

function makeToken(
  payload: Record<string, unknown>,
  options?: { expiresIn?: number; secret?: string }
): string {
  return sign(payload, options?.secret ?? TEST_SECRET, {
    algorithm: "HS256",
    expiresIn: options?.expiresIn ?? 3600,
  });
}

beforeEach(() => {
  vi.stubEnv("JWT_SECRET", TEST_SECRET);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Next.js 16 proxy route protection", () => {
  it("protects both /admin and /student route trees", () => {
    expect(config.matcher).toEqual(["/admin/:path*", "/student/:path*"]);
  });

  it.each(["/admin/dashboard", "/student", "/student/test"])(
    "redirects unauthenticated requests on %s to /login",
    async (pathname) => {
      const req = new NextRequest(`http://localhost:3000${pathname}`);
      const res = await proxy(req);
      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toBe("http://localhost:3000/login");
    }
  );

  it("blocks STUDENT role from /admin routes while allowing /student routes", async () => {
    const studentToken = makeToken({
      userId: "u-student",
      email: "student@campus.ac.id",
      role: "STUDENT",
    });

    const adminReq = new NextRequest("http://localhost:3000/admin/dashboard", {
      headers: { cookie: `auth_token=${studentToken}` },
    });
    const adminRes = await proxy(adminReq);
    expect(adminRes.status).toBe(307);
    expect(adminRes.headers.get("location")).toBe("http://localhost:3000/login");

    const studentReq = new NextRequest("http://localhost:3000/student/speaking", {
      headers: { cookie: `auth_token=${studentToken}` },
    });
    const studentRes = await proxy(studentReq);
    expect(studentRes.status).toBe(200);
  });

  it("allows ADMIN role on /admin routes", async () => {
    const adminToken = makeToken({
      userId: "u-admin",
      email: "admin@campus.ac.id",
      role: "ADMIN",
    });

    const req = new NextRequest("http://localhost:3000/admin/dashboard", {
      headers: { cookie: `auth_token=${adminToken}` },
    });
    const res = await proxy(req);
    expect(res.status).toBe(200);
  });

  it("rejects expired, tampered, or non-HS256 tokens", async () => {
    const expiredToken = makeToken(
      { userId: "u-admin", role: "ADMIN" },
      { expiresIn: -10 }
    );
    const wrongSecretToken = makeToken(
      { userId: "u-admin", role: "ADMIN" },
      { secret: "different-secret" }
    );
    const algNoneHeader = Buffer.from(
      JSON.stringify({ alg: "none", typ: "JWT" })
    ).toString("base64url");
    const payloadPart = Buffer.from(
      JSON.stringify({ userId: "u-admin", role: "ADMIN" })
    ).toString("base64url");
    const algNoneToken = `${algNoneHeader}.${payloadPart}.sig`;

    for (const badToken of [expiredToken, wrongSecretToken, algNoneToken]) {
      const req = new NextRequest("http://localhost:3000/admin/dashboard", {
        headers: { cookie: `auth_token=${badToken}` },
      });
      const res = await proxy(req);
      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toBe("http://localhost:3000/login");
    }
  });
});
