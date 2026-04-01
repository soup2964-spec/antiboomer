export default function Stats() {
  return (
    <section className="bg-base-100 py-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-base-100 rounded-2xl border border-base-300 p-8 text-center">
            <div className="text-5xl font-bold mb-3">9</div>
            <div className="text-sm uppercase tracking-wide text-base-content/70 font-medium">Social platforms supported</div>
          </div>
          <div className="bg-base-100 rounded-2xl border border-base-300 p-8 text-center">
            <div className="text-5xl font-bold mb-3">1,213,345</div>
            <div className="text-sm uppercase tracking-wide text-base-content/70 font-medium">Posts published by users</div>
          </div>
          <div className="bg-base-100 rounded-2xl border border-base-300 p-8 text-center">
            <div className="text-5xl font-bold mb-3">2 min</div>
            <div className="text-sm uppercase tracking-wide text-base-content/70 font-medium">Average time to post everywhere</div>
          </div>
        </div>
      </div>
    </section>
  );
}
