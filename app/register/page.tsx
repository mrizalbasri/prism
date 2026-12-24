import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Daftar | PRISM" };

export default function RegisterPage() {
  return (
    <AuthShell title="Buat akun PRISM" lead="Isi data singkat ini untuk mulai mengenali kemampuanmu.">
      <RegisterForm />
    </AuthShell>
  );
}
