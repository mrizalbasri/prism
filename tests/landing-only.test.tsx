// @vitest-environment happy-dom

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";

const APP_ROUTE = /^\/(login|register|student|admin|demo|api)/;

async function renderLanding() {
  const [header, hero, demo, finalCta, footer] = await Promise.all([
    import("@/components/landing/LandingHeader"),
    import("@/components/landing/HeroSection"),
    import("@/components/landing/InteractiveDemo"),
    import("@/components/landing/FinalCtaSection"),
    import("@/components/landing/LandingFooter"),
  ]);
  const props = { isAuthenticated: false, destination: "/register" };
  const { container } = render(
    <>
      <header.default {...props} />
      <hero.default {...props} />
      <demo.default />
      <finalCta.default {...props} />
      <footer.default {...props} />
    </>,
  );
  return [...container.querySelectorAll("a")].map((link) => link.getAttribute("href") ?? "");
}

beforeEach(() => vi.resetModules());
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

it("links only to landing sections when landing-only mode is on", async () => {
  vi.stubEnv("NEXT_PUBLIC_LANDING_ONLY", "true");
  const hrefs = await renderLanding();
  expect(hrefs.filter((href) => APP_ROUTE.test(href))).toEqual([]);
  expect(hrefs).toContain("#demo-section");

  const { default: config } = await import("../next.config");
  expect(await config.redirects?.()).toHaveLength(1);
});

it("keeps login and register links, and adds no redirects, by default", async () => {
  vi.stubEnv("NEXT_PUBLIC_LANDING_ONLY", "");
  const hrefs = await renderLanding();
  expect(hrefs).toContain("/login");
  expect(hrefs).toContain("/register");

  const { default: config } = await import("../next.config");
  expect(await config.redirects?.()).toEqual([]);
});
