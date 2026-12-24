import Link from "next/link";
import Logo from "@/components/ui/Logo";
import { LANDING_ONLY } from "@/lib/landing-only";
import "./closing.css";

type LandingFooterProps = {
  isAuthenticated: boolean;
  destination: string;
};

export default function LandingFooter({ isAuthenticated, destination }: LandingFooterProps) {
  return (
    <footer className="landing-footer">
      <div className="landing-container">
        <div className="footer-top">
          <div className="footer-brand">
            <a href="#top" aria-label="PRISM, kembali ke atas">
              <Logo className="h-11 w-36" />
            </a>
            <p>
              Tes penempatan dan latihan bahasa Inggris
              <br />
              untuk mendukung perjalanan akademikmu.
            </p>
          </div>
          <nav aria-label="Navigasi footer">
            <a href="#placement-test">Tes Penempatan</a>
            <a href="#ai-learning">Modul Belajar</a>
            <a href="#demo-section">Demo</a>
            <a href="#faq">FAQ</a>
            {!LANDING_ONLY && (
              <Link href={isAuthenticated ? destination : "/login"}>
                {isAuthenticated ? "Dashboard" : "Masuk"}
              </Link>
            )}
          </nav>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} PRISM. All rights reserved.</p>
          <p>President University Pekanbaru · Riau, Indonesia</p>
        </div>
      </div>
    </footer>
  );
}
