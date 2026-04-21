"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type AuthCardProps = {
  variant: "signin" | "signup";
};

export default function AuthCard({ variant }: AuthCardProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const isSignup = variant === "signup";
  const title = isSignup ? "Sign-up in seconds..." : "Sign in in seconds...";
  const emailLabel = isSignup ? "Sign-up with email" : "Sign in with email";

  return (
    <div className="min-h-screen bg-primary/5 flex items-center justify-center px-4">
      <div className="w-full max-w-md opacity-0 animate-fade-in">
        <div className="text-center mb-4">
          <h1 className="text-3xl font-bold mb-2">{title}</h1>
          <p className="text-gray-600">Then start scheduling weeks of content in minutes</p>
        </div>
        <div className="bg-base-100 border border-primary/30 rounded-lg p-8">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (isSignup) router.push("/onboarding");
            }}
          >
            <div>
              <label htmlFor="auth-email" className="block text-sm font-medium text-gray-700 mb-1">
                {emailLabel}
              </label>
              <input
                id="auth-email"
                required
                placeholder="email@example.com"
                className="input input-bordered w-full"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={!email.trim()}>
              Send login link
            </button>
          </form>
          <div className="flex justify-center mt-6">
            <div
              className="rounded-lg border border-dashed border-base-300 bg-base-200/40 px-4 py-6 text-center text-xs text-base-content/50 max-w-[300px]"
              role="status"
              aria-label="Security verification placeholder"
            >
              Cloudflare Turnstile can be wired here when a site key is configured.
            </div>
          </div>
          <div className="mt-6 text-center">
            {isSignup ? (
              <p className="text-sm text-gray-600">
                Already have an account?{" "}
                <Link className="text-primary hover:text-primary-focus font-medium" href="/signin">
                  Sign in here
                </Link>
              </p>
            ) : (
              <p className="text-sm text-gray-600">
                Don&apos;t have an account?{" "}
                <Link className="text-primary hover:text-primary-focus font-medium" href="/create-account">
                  Create one
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
