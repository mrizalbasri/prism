"use client";

import { useEffect } from "react";
import "./motion.css";

const TARGETS = [
  ".section-copy",
  ".section-heading",
  ".placement-stage",
  ".learning-module",
  ".learning-flow li",
  ".writing-demo-stage",
  ".landing-faq-item",
  ".final-poster",
]
  .map((selector) => `.prism-landing ${selector}`)
  .join(",");

const STAGGER_MS = 80;

// Plays each block's entrance once, when it scrolls into view. Blocks are hidden only from here,
// so the page stays readable without JavaScript.
export default function LandingMotion() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const waiting = Array.from(document.querySelectorAll<HTMLElement>(TARGETS)).filter(
      (element) => element.getBoundingClientRect().top > window.innerHeight,
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, index) => {
            const element = entry.target as HTMLElement;
            element.style.setProperty("--motion-delay", `${index * STAGGER_MS}ms`);
            element.dataset.motion = "in";
            observer.unobserve(element);
          });
      },
      { rootMargin: "0px 0px -10% 0px" },
    );

    waiting.forEach((element) => {
      element.dataset.motion = "wait";
      observer.observe(element);
    });

    return () => {
      observer.disconnect();
      waiting.forEach((element) => delete element.dataset.motion);
    };
  }, []);

  return null;
}
