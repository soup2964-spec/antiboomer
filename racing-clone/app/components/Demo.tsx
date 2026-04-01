export default function Demo() {
  return (
    <section className="relative w-full bg-base-100 pb-6" id="demo">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="relative w-full max-w-5xl mx-auto">
          <div className="relative aspect-video w-full rounded-lg overflow-hidden border-4 border-black bg-black">
            <iframe
              src="https://www.youtube.com/embed/FR5e4r_QYfA?rel=0&modestbranding=1&controls=1&showinfo=0"
              title="Post Bridge Demo"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
              className="absolute inset-0 w-full h-full border-0"
              style={{ border: "none", outline: "none", transform: "translateZ(0)", willChange: "auto" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
