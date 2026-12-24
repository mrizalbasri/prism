import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Masuk | PRISM" };

export default function LoginPage() {
  return (
    <AuthShell title="Masuk ke PRISM" lead="Lanjutkan tes atau latihan terakhirmu.">
      <LoginForm />
    </AuthShell>
  );
}
