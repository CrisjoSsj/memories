import Image from "next/image";
import { TEMPLATES, type OccasionId } from "@/lib/templates";

type Props = {
  active: OccasionId;
  // Every photo stays mounted so switching occasions cross-fades instead of flashing.
  occasions?: OccasionId[];
};

export function CreatePhotoBackdrop({ active, occasions = [active] }: Props) {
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
          className={`object-cover transition-opacity duration-700 motion-reduce:transition-none ${
            id === active ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
      <div className="absolute inset-0 bg-linear-to-b from-black/60 via-black/25 to-black/85" />
    </div>
  );
}
