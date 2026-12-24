import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({
  user: vi.fn(),
  findFirst: vi.fn(),
  create: vi.fn(),
  updateUser: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  getCurrentUserFromRequest: mocks.user,
  createAuditLog: vi.fn(),
}));
vi.mock("@/lib/settings", () => ({ getTestSettings: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  default: {
    testAttempt: {
      findMany: vi.fn().mockResolvedValue([]),
      findFirst: mocks.findFirst,
      create: mocks.create,
    },
    sectionAttempt: { create: vi.fn(), findMany: vi.fn().mockResolvedValue([]) },
    user: { update: mocks.updateUser },
  },
}));

import { POST } from "@/app/api/test/start/route";

/** Answers prisma.testAttempt.findFirst from the student's attempts, honouring the status filter. */
function withAttempt(status: string | null) {
  mocks.findFirst.mockImplementation(async ({ where }) => {
    const wanted: string[] = where.status.in ?? [where.status];
    return status && wanted.includes(status) ? { id: "old", status, sectionAttempts: [] } : null;
  });
}

const start = () => POST(new NextRequest("http://localhost/api/test/start", { method: "POST" }));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.create.mockResolvedValue({ id: "new" });
});

describe("POST /api/test/start", () => {
  it.each(["COMPLETED", "FAILED"])("refuses a new test after a %s one", async (status) => {
    mocks.user.mockResolvedValue({ id: "u", role: "STUDENT", allowRetake: false });
    withAttempt(status);

    expect((await start()).status).toBe(403);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("tells the student that the answers are kept when scoring failed", async () => {
    mocks.user.mockResolvedValue({ id: "u", role: "STUDENT", allowRetake: false });
    withAttempt("FAILED");

    expect((await (await start()).json()).error).toContain("sudah tersimpan");
  });

  it("uses up the permission when an admin allows a retake", async () => {
    mocks.user.mockResolvedValue({ id: "u", role: "STUDENT", allowRetake: true });
    withAttempt("FAILED");

    expect((await start()).status).toBe(200);
    expect(mocks.create).toHaveBeenCalledOnce();
    expect(mocks.updateUser).toHaveBeenCalledWith({ where: { id: "u" }, data: { allowRetake: false } });
  });

  it("lets a new student start", async () => {
    mocks.user.mockResolvedValue({ id: "u", role: "STUDENT", allowRetake: false });
    withAttempt(null);

    expect((await start()).status).toBe(200);
  });
});
