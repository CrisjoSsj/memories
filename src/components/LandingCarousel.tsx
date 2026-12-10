import Image from "next/image";

const ROW_ONE = ["birthday-1", "wedding-1", "farewell-1", "birthday-2", "wedding-2"];
const ROW_TWO = ["farewell-2", "birthday-3", "wedding-3", "farewell-3", "birthday-1"];

function Row({ photos, isReverse }: { photos: string[]; isReverse?: boolean }) {
  // The list is doubled so translating by -50% loops without a visible seam.
  const loop = [...photos, ...photos];
  return (
    <div className="landing-row overflow-x-auto motion-safe:overflow-hidden">
      <ul
        className={`landing-track flex w-max gap-3 px-3 sm:gap-4 ${isReverse ? "landing-track-reverse" : ""}`}
      >
        {loop.map((name, i) => (
          <li
            key={`${name}-${i}`}
            aria-hidden={i >= photos.length}
            className={`relative h-56 w-40 shrink-0 overflow-hidden rounded-[22px] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.8)] ring-1 ring-white/10 sm:h-72 sm:w-52 ${
              i % 2 === 0 ? "-rotate-1" : "rotate-1"
            }`}
          >
            <Image
              src={`/landing/${name}.jpg`}
              alt=""
              fill
              sizes="(min-width: 640px) 208px, 160px"
              className="object-cover"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LandingCarousel({ label }: { label: string }) {
  return (
    <section aria-label={label} className="landing-fade flex flex-col gap-3 py-2 sm:gap-4">
      <Row photos={ROW_ONE} />
      <Row photos={ROW_TWO} isReverse />
    </section>
  );
}
