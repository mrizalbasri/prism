"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";

type PasswordFieldProps = Omit<ComponentProps<"input">, "type" | "id"> & { hint?: string };

export default function PasswordField({ hint, ...inputProps }: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <div className="auth-field">
      <label htmlFor="password">Password</label>
      <div className="auth-password">
        <input
          {...inputProps}
          id="password"
          type={isVisible ? "text" : "password"}
          aria-describedby={hint ? "password-hint" : undefined}
        />
        <button
          type="button"
          aria-label={isVisible ? "Sembunyikan password" : "Tampilkan password"}
          onClick={() => setIsVisible(!isVisible)}
        >
          <Icon size={20} aria-hidden="true" />
        </button>
      </div>
      {hint && (
        <p id="password-hint" className="auth-hint">
          {hint}
        </p>
      )}
    </div>
  );
}
