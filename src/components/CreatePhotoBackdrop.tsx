import Image from "next/image";
import { TEMPLATES, type OccasionId } from "@/lib/templates";

type Props = {
  active: OccasionId;
  // Every photo stays mounted so switching occasions cross-fades instead of flashing.
  occasions?: OccasionId[];
  // The honoree's own photo (local preview or uploaded cover) replaces the stock photo.
  customSrc?: string | null;
};

export function CreatePhotoBackdrop({ active, occasions = [active], customSrc = null }: Props) {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 bg-black">
      {occasions.map((id) => (
        <Image
          key={id}
          src={TEMPLATES[id].photo}
          alt=""
          fill
          sizes="100vw"
          preload={id === active}
          className={`scale-110 object-cover transition-opacity lg:blur-2xl duration-700 motion-reduce:transition-none ${
            id === active ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
      {customSrc && (
        // eslint-disable-next-line @next/next/no-img-element -- blob or remote Supabase URL
        <img
          key={customSrc}
          src={customSrc}
          alt=""
          className="anim-fade absolute inset-0 h-full w-full scale-110 object-cover lg:blur-2xl"
        />
      )}
      <div className="absolute inset-0 bg-linear-to-b from-black/80 via-black/50 to-black/85 lg:from-black/70 lg:via-black/55 lg:to-black/80" />
    </div>
  );
}
