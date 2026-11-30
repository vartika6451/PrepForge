"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowRight, ShieldCheck, Check } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AuthCard } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/Button";
import { CONTROL_CLASSES } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";

export default function SignUpPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Password strength checks
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isMatch = password.length > 0 && password === confirmPassword;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!termsAccepted) {
      setError("Please accept the terms and conditions to continue.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!hasMinLength || !hasUppercase || !hasNumber) {
      setError("Password does not meet all security requirements.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          password,
          confirmPassword,
          termsAccepted
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create account");
      }

      await refreshUser();
      // Redirect directly to onboarding wizard
      router.push("/onboarding");
    } catch (err) {
      setError((err instanceof Error && err.message) || "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleOAuth() {
    try {
      const res = await fetch("/api/auth/google");
      if (res.redirected) {
        window.location.href = res.url;
      } else {
        const data = await res.json();
        setError(data.message || "Google OAuth configuration required.");
      }
    } catch {
      setError("Unable to initiate Google sign-in.");
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <AuthCard
        title="Create your account"
        subtitle="Forge your skills. Crack your dream engineering role."
        error={error}
        footer={
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-body">
            <ShieldCheck className="w-4 h-4 text-status-success" aria-hidden="true" />
            <span>Bcrypt cryptographic hashing • Isolated private user database</span>
          </div>
        }
      >
          {/* Google Sign In Button */}
          <Button onClick={handleGoogleOAuth} variant="secondary" className="w-full mb-6">
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </Button>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-surface px-3 text-body tabular-nums">Or register with email</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="signup-field-1"
              label="Full Name"
              type="text"
              required
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              placeholder="Alex Mercer"
            />

            <Input
              id="signup-field-2"
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="alex@example.com"
            />

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="signup-field-3" className="text-xs font-medium text-body">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-xs text-body hover:text-heading flex items-center gap-1"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showPassword ? "Hide" : "Show"}</span>
                </button>
              </div>
              <input id="signup-field-3"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className={CONTROL_CLASSES}
              />

              {/* Password Requirements Indicator */}
              <div className="grid grid-cols-3 gap-1.5 mt-2">
                <div
                  className={`text-[10px] flex items-center gap-1 ${
                    hasMinLength ? "text-status-success" : "text-body"
                  }`}
                >
                  <Check className={`w-3 h-3 ${hasMinLength ? "opacity-100" : "opacity-30"}`} />
                  <span>8+ chars</span>
                </div>
                <div
                  className={`text-[10px] flex items-center gap-1 ${
                    hasUppercase ? "text-status-success" : "text-body"
                  }`}
                >
                  <Check className={`w-3 h-3 ${hasUppercase ? "opacity-100" : "opacity-30"}`} />
                  <span>Uppercase</span>
                </div>
                <div
                  className={`text-[10px] flex items-center gap-1 ${
                    hasNumber ? "text-status-success" : "text-body"
                  }`}
                >
                  <Check className={`w-3 h-3 ${hasNumber ? "opacity-100" : "opacity-30"}`} />
                  <span>Number</span>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="signup-field-4" className="block text-xs font-medium text-body mb-1.5">
                Confirm Password
              </label>
              <input id="signup-field-4"
                type={showPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className={`${CONTROL_CLASSES} ${confirmPassword && !isMatch ? "border-status-danger" : ""}`}
              />
              {confirmPassword && !isMatch && (
                <p className="text-[11px] text-status-danger mt-1">Passwords do not match</p>
              )}
            </div>

            {/* Terms and conditions */}
            <div className="flex items-start gap-2.5 pt-1">
              <input
                type="checkbox"
                id="terms"
                checked={termsAccepted}
                onChange={e => setTermsAccepted(e.target.checked)}
                className="mt-1 w-4 h-4 rounded border-border text-accent-hover focus:ring-accent bg-surface-secondary cursor-pointer"
              />
              <label htmlFor="terms" className="text-xs text-body leading-snug cursor-pointer">
                I agree to the{" "}
                <span className="text-heading underline">Terms of Service</span> and{" "}
                <span className="text-heading underline">Privacy Policy</span>.
              </label>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full mt-2"
            >
              {loading ? (
                <span>Creating account...</span>
              ) : (
                <>
                  <span>Create Free Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-xs text-body">
            Already have an account?{" "}
            <Link href="/login" className="text-accent-hover hover:text-heading font-medium">
              Log in here
            </Link>
          </div>
      </AuthCard>
    </div>
  );
}
