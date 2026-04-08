import Link from "next/link";

type ClerkAuthShellProps = {
  children: React.ReactNode;
  title: string;
  description: string;
};

/**
 * Branded layout for Clerk `<SignIn />` / `<SignUp />` — matches landing hero tone (corporate + motorsports).
 */
export default function ClerkAuthShell({ children, title, description }: ClerkAuthShellProps) {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-base-200/30">
      {/* Soft brand gradient — same primary/accent family as DaisyUI corporate */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,oklch(58%_0.158_241.966/0.2),transparent_55%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_100%_100%,oklch(60%_0.118_184.704/0.14),transparent_50%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_0%_100%,oklch(58%_0.158_241.966/0.08),transparent_45%)]"
        aria-hidden
      />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-8">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-base-content transition-opacity hover:opacity-80"
        >
          Sponsorik
        </Link>
        <Link
          href="/"
          className="text-sm font-medium text-base-content/70 transition-colors hover:text-primary"
        >
          ← Back to home
        </Link>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-col items-center px-4 pb-16 pt-2 sm:px-6 sm:pt-6">
        <div className="w-full space-y-8">
          <div className="space-y-2 px-1 text-center">
            <h1 className="text-balance text-3xl font-bold tracking-tight text-base-content sm:text-4xl">
              {title}
            </h1>
            <p className="mx-auto max-w-md text-base leading-relaxed text-base-content/70">{description}</p>
          </div>
          <div className="w-full">{children}</div>
        </div>
      </main>
    </div>
  );
}
