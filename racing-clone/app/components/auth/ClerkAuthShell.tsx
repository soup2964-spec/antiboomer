import Link from "next/link";

type ClerkAuthShellProps = {
  children: React.ReactNode;
  title: string;
  description: string;
};

/**
 * Auth layout inspired by a centered headline + card pattern (social first, email flow below),
 * using DaisyUI corporate tokens so it matches the rest of Sponsorfi.
 */
export default function ClerkAuthShell({ children, title, description }: ClerkAuthShellProps) {
  return (
    <div className="relative min-h-dvh bg-base-200 text-base-content">
      {/* Very light brand wash — keeps the page airy like a pale mint/off-white canvas */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_100%_70%_at_50%_-30%,oklch(58%_0.158_241.966/0.08),transparent_55%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_40%_at_100%_100%,oklch(60%_0.118_184.704/0.06),transparent_50%)]"
        aria-hidden
      />

      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-8">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-base-content transition-opacity hover:opacity-80"
        >
          Sponsorfi
        </Link>
        <Link
          href="/"
          className="text-sm font-medium text-base-content/60 transition-colors hover:text-primary"
        >
          ← Back to home
        </Link>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-[28rem] flex-col items-stretch px-4 pb-20 pt-4 sm:px-6 sm:pt-8">
        <div className="w-full space-y-6 sm:space-y-8">
          <div className="space-y-2 text-center">
            <h1 className="text-balance text-2xl font-bold tracking-tight text-base-content sm:text-3xl">
              {title}
            </h1>
            <p className="text-pretty text-sm leading-relaxed text-base-content/60 sm:text-base">
              {description}
            </p>
          </div>

          {/* Single card shell — Clerk inner `card` is flattened via appearance so this reads as one panel */}
          <div className="w-full rounded-xl border border-base-300/90 bg-base-100 px-5 py-7 shadow-sm sm:rounded-2xl sm:px-8 sm:py-9">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
