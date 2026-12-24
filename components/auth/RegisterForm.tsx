"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PasswordField from "./PasswordField";

const MAJORS = [
  "Information Technology",
  "Information System",
  "Business Administration",
  "Accounting",
];

export default function RegisterForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    major: "",
    cohort: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal mendaftar");
      }

      // Registering already signs the student in.
      router.push("/student");
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Terjadi kesalahan sistem");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}
      <div className="auth-field">
        <label htmlFor="fullName">Nama lengkap</label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          minLength={2}
          value={formData.fullName}
          onChange={handleChange}
        />
      </div>
      <div className="auth-field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={formData.email}
          onChange={handleChange}
          placeholder="nama@student.president.ac.id"
        />
      </div>
      <div className="auth-row">
        <div className="auth-field">
          <label htmlFor="major">Program studi</label>
          <select id="major" name="major" required value={formData.major} onChange={handleChange}>
            <option value="">Pilih program studi</option>
            {MAJORS.map((major) => (
              <option key={major} value={major}>
                {major}
              </option>
            ))}
          </select>
        </div>
        <div className="auth-field">
          <label htmlFor="cohort">Angkatan</label>
          <input
            id="cohort"
            name="cohort"
            type="text"
            inputMode="numeric"
            required
            value={formData.cohort}
            onChange={handleChange}
            placeholder="2024"
          />
        </div>
      </div>
      <PasswordField
        name="password"
        autoComplete="new-password"
        required
        minLength={8}
        value={formData.password}
        onChange={handleChange}
        hint="Minimal 8 karakter"
      />
      <button type="submit" disabled={isLoading} className="landing-button primary auth-submit">
        {isLoading ? "Mendaftar..." : "Daftar"}
      </button>
      <p className="auth-switch">
        Sudah punya akun? <Link href="/login">Masuk di sini</Link>
      </p>
    </form>
  );
}
