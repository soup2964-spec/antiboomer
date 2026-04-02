"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const googleIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 48 48" aria-hidden>
    <path
      fill="#FFC107"
      d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
    />
    <path
      fill="#FF3D00"
      d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
    />
    <path
      fill="#4CAF50"
      d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
    />
    <path
      fill="#1976D2"
      d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
    />
  </svg>
);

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
          <button
            type="button"
            className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg text-gray-700 font-medium transition-colors mb-4"
            onClick={() => {
              if (isSignup) router.push("/onboarding");
            }}
          >
            {googleIcon}
            {isSignup ? "Sign-up with Google" : "Continue with Google"}
          </button>
          <div className="divider text-xs text-gray-500">or</div>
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
