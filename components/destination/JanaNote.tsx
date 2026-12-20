// Temporary joke page shown at /destination/safaga.
// To bring the real Safaga page back, delete this file and the
// `id === "safaga"` lines in app/destination/[id]/page.tsx.
import SiteLayout from "@/components/site/SiteLayout";

const SONG_URL = "https://www.youtube.com/watch?v=4ZpCu3BFwa0";

export default function JanaNote() {
  return (
    <SiteLayout>
      <section
        dir="rtl"
        className="jana-note min-h-[calc(100dvh-72px)] flex items-center justify-center px-5 py-16 bg-[#f5efe3] dark:bg-[#0a151f]"
      >
        <article className="w-full max-w-md rounded-3xl bg-[#fffaf0] dark:bg-[#12394d] border border-[#e4d9c3] dark:border-white/10 shadow-[0_20px_60px_-30px_rgba(18,57,77,0.45)] px-7 py-10 text-center">
          <h1 className="font-display text-3xl sm:text-4xl leading-snug text-[#12394d] dark:text-white">
            مليش غيرك يا <span dir="ltr" className="text-[#5a7a1f] dark:text-[#b5d36a]">jana</span>
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-[#12394d]/80 dark:text-white/80">
            افهمي، حياتي الشغل وإنتِ وبس
          </p>

          <a
            href={SONG_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-9 inline-flex items-center gap-2.5 rounded-full bg-[#12394d] dark:bg-[#91b149] px-6 py-3 text-[15px] font-semibold text-white dark:text-[#0a151f] transition-colors hover:bg-[#1d5770] dark:hover:bg-[#a6c55c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#91b149]"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
              <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
            </svg>
            اسمعي «چانا»، عمرو دياب
          </a>
        </article>
      </section>
    </SiteLayout>
  );
}
