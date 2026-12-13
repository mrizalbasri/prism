import Link from "next/link";
import Logo from "@/components/ui/Logo";
import "./closing.css";

type LandingFooterProps = {
  user: { fullName: string; role: string } | null;
  destination: string;
};

export default function LandingFooter({ user, destination }: LandingFooterProps) {
  return (
    <footer className="landing-footer">
      <div className="landing-container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link href="#top" aria-label="PRISM, kembali ke atas">
              <Logo className="h-11 w-36" />
            </Link>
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
            <Link href={user ? destination : "/login"}>{user ? "Dashboard" : "Masuk"}</Link>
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
