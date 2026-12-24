// @vitest-environment happy-dom

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import LandingMotion from "@/components/landing/LandingMotion";

let reveal: (target: Element) => void;

function renderPage() {
  const { container, unmount } = render(
    <div className="prism-landing">
      <div className="section-heading" />
      <div className="final-poster" />
      <LandingMotion />
    </div>,
  );
  return {
    first: container.querySelector<HTMLElement>(".section-heading")!,
    last: container.querySelector<HTMLElement>(".final-poster")!,
    unmount,
  };
}

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches }));
}

beforeEach(() => {
  stubReducedMotion(false);
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: unknown[]) => void) {
        reveal = (target) => callback([{ isIntersecting: true, target }]);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    return { top: this.classList.contains("final-poster") ? 5000 : 100 } as DOMRect;
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("holds back only blocks below the fold and reveals them once in view", () => {
  const { first, last } = renderPage();
  expect(first.dataset.motion).toBeUndefined();
  expect(last.dataset.motion).toBe("wait");

  act(() => reveal(last));
  expect(last.dataset.motion).toBe("in");
});

it("hides nothing when the visitor prefers reduced motion", () => {
  stubReducedMotion(true);
  expect(renderPage().last.dataset.motion).toBeUndefined();
});
