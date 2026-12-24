// @vitest-environment happy-dom

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import LoginForm from "@/components/auth/LoginForm";
import RegisterForm from "@/components/auth/RegisterForm";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

function stubResponse(ok: boolean, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue({ ok, json: async () => body });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function type(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

beforeEach(() => push.mockClear());

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("opens the dashboard right after registering", async () => {
  const fetchMock = stubResponse(true, { user: {} });
  const { container } = render(<RegisterForm />);
  type("Nama lengkap", "Siti Aminah");
  type("Email", "siti@example.com");
  type("Program studi", "Accounting");
  type("Angkatan", "2024");
  type("Password", "rahasia123");
  fireEvent.submit(container.querySelector("form")!);

  await waitFor(() => expect(push).toHaveBeenCalledWith("/student"));
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
    fullName: "Siti Aminah",
    email: "siti@example.com",
    major: "Accounting",
    cohort: "2024",
    password: "rahasia123",
  });
});

it("asks for the same password length as the server", () => {
  render(<RegisterForm />);
  expect(screen.getByLabelText("Password").getAttribute("minlength")).toBe("8");
});

it("sends each role to its own dashboard after login", async () => {
  for (const [role, path] of [["ADMIN", "/admin/dashboard"], ["STUDENT", "/student"]]) {
    stubResponse(true, { user: { role } });
    const { container, unmount } = render(<LoginForm />);
    fireEvent.submit(container.querySelector("form")!);
    await waitFor(() => expect(push).toHaveBeenLastCalledWith(path));
    unmount();
  }
});

it("announces a failed login and stays on the page", async () => {
  stubResponse(false, { error: "Email atau password salah." });
  const { container } = render(<LoginForm />);
  fireEvent.submit(container.querySelector("form")!);

  expect((await screen.findByRole("alert")).textContent).toBe("Email atau password salah.");
  expect(push).not.toHaveBeenCalled();
});

it("can show and hide the password", () => {
  render(<LoginForm />);
  const input = screen.getByLabelText("Password");
  fireEvent.click(screen.getByRole("button", { name: "Tampilkan password" }));
  expect(input.getAttribute("type")).toBe("text");
  fireEvent.click(screen.getByRole("button", { name: "Sembunyikan password" }));
  expect(input.getAttribute("type")).toBe("password");
});
