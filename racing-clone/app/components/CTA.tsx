import Link from "next/link";

export default function CTA() {
  return (
    <section className="bg-base-100 py-24">
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-gradient-to-br from-base-200/70 via-primary/5 to-base-200/70 rounded-3xl p-12 md:p-16">
          <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
            <h2 className="font-bold text-3xl md:text-5xl tracking-tight mb-6">
              Ready to get <span className="text-primary">started</span>?
            </h2>
            <p className="text-lg text-base-content/70 mb-8">
              Join thousands of busy founders who save hours every week with post bridge. Start your free trial today.
            </p>
            <Link href="/dashboard/create" className="btn btn-primary btn-wide rounded-full">
              Try for free
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
