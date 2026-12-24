"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { LANDING_ONLY } from "@/lib/landing-only";
import "./header.css";

type LandingHeaderProps = {
  isAuthenticated: boolean;
  destination: string;
};

const LINKS = [
  { name: "Tes Penempatan", href: "#placement-test" },
  { name: "Modul Belajar", href: "#ai-learning" },
  { name: "Demo", href: "#demo-section" },
  { name: "FAQ", href: "#faq" },
] as const;

export default function LandingHeader({ isAuthenticated, destination }: LandingHeaderProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState("");
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      if (y < 160) setCurrent("");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const sections = LINKS
      .map((link) => document.getElementById(link.href.slice(1)))
      .filter((section): section is HTMLElement => section !== null);
    if (sections.length === 0) return;

    const visibleMap = new Map<string, IntersectionObserverEntry>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleMap.set(entry.target.id, entry);
          } else {
            visibleMap.delete(entry.target.id);
          }
        }
        if (window.scrollY < 160 || visibleMap.size === 0) {
          setCurrent("");
          return;
        }
        const active = Array.from(visibleMap.values()).sort(
          (a, b) => b.intersectionRect.height - a.intersectionRect.height,
        )[0];
        if (active) setCurrent(active.target.id);
      },
      { rootMargin: "-15% 0px -45% 0px", threshold: [0, 0.05, 0.15, 0.35, 0.6] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const closeOutside = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOutside);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOutside);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [open]);

  return (
    <header
      className={`landing-header${scrolled ? " is-scrolled" : ""}${open ? " is-menu-open" : ""}`}
      ref={headerRef}
    >
      <div className="landing-container header-container">
        <div className="header-shell">
          <div className="header-row">
            <Link
              href="/"
              className="header-brand"
              aria-label="PRISM, beranda"
              onClick={() => setOpen(false)}
            >
              <Logo className="h-10 w-32" />
            </Link>

            <nav className="desktop-navigation" aria-label="Navigasi utama">
              {LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={current === link.href.slice(1) ? "location" : undefined}
                >
                  {link.name}
                </a>
              ))}
            </nav>

            <div className="desktop-auth">
              {LANDING_ONLY ? (
                <a href="#demo-section" className="landing-button primary header-cta">
                  Lihat Demo
                </a>
              ) : isAuthenticated ? (
                <Link href={destination} className="landing-button primary header-cta">
                  Dashboard
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link href="/login" className="header-login">
                    Masuk
                  </Link>
                  <Link href="/register" className="landing-button primary header-cta">
                    Mulai Tes
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </>
              )}
            </div>

            <button
              ref={toggleRef}
              type="button"
              className="mobile-menu-toggle"
              aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
              aria-expanded={open}
              aria-controls="landing-mobile-menu"
              onClick={() => setOpen((prev) => !prev)}
            >
              {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <nav
          id="landing-mobile-menu"
          className={`mobile-navigation${open ? " is-open" : ""}`}
          aria-label="Navigasi mobile"
          inert={!open}
        >
          <div className="mobile-navigation-panel">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={current === link.href.slice(1) ? "location" : undefined}
                onClick={() => setOpen(false)}
              >
                {link.name}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            ))}
            <div className="mobile-auth">
              {LANDING_ONLY ? (
                <a
                  href="#demo-section"
                  className="landing-button primary"
                  onClick={() => setOpen(false)}
                >
                  Lihat Demo
                </a>
              ) : isAuthenticated ? (
                <Link
                  href={destination}
                  className="landing-button primary"
                  onClick={() => setOpen(false)}
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="landing-button secondary"
                    onClick={() => setOpen(false)}
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/register"
                    className="landing-button primary"
                    onClick={() => setOpen(false)}
                  >
                    Mulai Tes
                  </Link>
                </>
              )}
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
