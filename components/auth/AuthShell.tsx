import type { ReactNode } from "react";
import Link from "next/link";
import Logo from "@/components/ui/Logo";
import HeroPrism from "@/components/landing/HeroPrism";
import "@/app/landing.css";
import "@/components/landing/motion.css";
import "./auth.css";

type AuthShellProps = {
  title: string;
  lead: string;
  children: ReactNode;
};

export default function AuthShell({ title, lead, children }: AuthShellProps) {
  return (
    <div className="prism-landing auth-page">
      <aside className="auth-scene">
        <p className="auth-statement">Satu tes untuk mengenali enam skill bahasa Inggrismu.</p>
        <HeroPrism className="auth-prism" onDark />
      </aside>
      <main className="auth-main">
        <Link href="/" className="auth-logo" aria-label="PRISM, kembali ke beranda">
          <Logo className="h-12 w-40" priority />
        </Link>
        <div className="auth-content">
          <h1>{title}</h1>
          <p className="auth-lead">{lead}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
