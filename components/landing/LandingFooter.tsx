import Link from "next/link";
import { ArrowUp } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { LANDING_ONLY } from "@/lib/landing-only";
import "./footer.css";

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
            <Logo className="h-12 w-40" imageClassName="brightness-0 invert" />
            <p>Tes penempatan dan latihan bahasa Inggris untuk mendukung perjalanan akademikmu.</p>
          </div>
          <nav className="footer-column" aria-labelledby="footer-explore">
            <h2 id="footer-explore">Jelajahi</h2>
            <a href="#placement-test">Tes Penempatan</a>
            <a href="#ai-learning">Modul Belajar</a>
            <a href="#demo-section">Demo</a>
            <a href="#faq">FAQ</a>
          </nav>
          {!LANDING_ONLY && (
            <nav className="footer-column" aria-labelledby="footer-account">
              <h2 id="footer-account">Akun</h2>
              {isAuthenticated ? (
                <Link href={destination}>Dashboard</Link>
              ) : (
                <>
                  <Link href="/login">Masuk</Link>
                  <Link href="/register">Daftar</Link>
                </>
              )}
            </nav>
          )}
          <div className="footer-column">
            <h2>Kampus</h2>
            <p>
              President University Pekanbaru
              <br />
              Riau, Indonesia
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} PRISM. All rights reserved.</p>
          <a href="#top" className="footer-to-top" aria-label="PRISM, kembali ke atas">
            Kembali ke atas
            <span aria-hidden="true">
              <ArrowUp size={18} />
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
