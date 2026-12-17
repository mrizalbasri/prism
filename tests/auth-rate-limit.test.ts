import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  verifyPassword: vi.fn(),
}));

vi.mock("@/lib/queue", () => ({ getFailFastRedis: () => null }));
vi.mock("@/lib/prisma", () => ({ default: { user: { findUnique: mocks.findUnique } } }));
vi.mock("@/lib/auth", () => ({
  verifyPassword: mocks.verifyPassword,
  hashPassword: vi.fn(),
  generateToken: vi.fn(() => "token"),
  setAuthCookie: vi.fn(),
  createAuditLog: vi.fn(),
  validateRegistrationData: () => ({ valid: true, errors: [] }),
}));

import { POST as login } from "@/app/api/auth/login/route";
import { POST as register } from "@/app/api/auth/register/route";
import { resetInMemoryRateLimits } from "@/lib/rate-limit";

function post(path: string, forwardedFor: string, body: object) {
  return new NextRequest(`http://localhost${path}`, {
    method: "POST",
    headers: { "x-forwarded-for": forwardedFor },
    body: JSON.stringify(body),
  });
}

const attempt = (forwardedFor: string, email = "a@campus.test") =>
  login(post("/api/auth/login", forwardedFor, { email, password: "guess" }));

beforeEach(() => {
  vi.clearAllMocks();
  resetInMemoryRateLimits();
  mocks.findUnique.mockResolvedValue({ id: "u1", status: "ACTIVE", passwordHash: "hash" });
  mocks.verifyPassword.mockResolvedValue(false);
});

describe("login rate limit", () => {
  it("is not bypassed by forging x-forwarded-for", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await attempt(`10.9.8.${i}, 203.0.113.5`)).status).toBe(401);
    }
    expect((await attempt("10.9.8.99, 203.0.113.5")).status).toBe(429);
  });

  it("does not let one IP lock the account for everyone else", async () => {
    for (let i = 0; i < 40; i++) await attempt("203.0.113.5");
    mocks.verifyPassword.mockResolvedValue(true);
    expect((await attempt("198.51.100.1")).status).toBe(200);
  });

  it("caps guesses against one account across many IPs", async () => {
    for (let i = 0; i < 30; i++) {
      expect((await attempt(`198.51.100.${i}`)).status).toBe(401);
    }
    expect((await attempt("198.51.100.200")).status).toBe(429);
    expect((await attempt("198.51.100.200", "b@campus.test")).status).toBe(401);
  });
});

it("lets a whole class register from one campus IP but stops bulk abuse", async () => {
  // An existing email short-circuits with 409, which is enough to show the limiter let it through.
  const submit = (i: number) =>
    register(post("/api/auth/register", "203.0.113.5", { email: `s${i}@campus.test` }));
  for (let i = 0; i < 200; i++) expect((await submit(i)).status).toBe(409);
  expect((await submit(201)).status).toBe(429);
});
