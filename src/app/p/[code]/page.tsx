import { Suspense } from "react";
import { FilmLoader } from "@/components/FilmLoader";
import RoomView from "./RoomView";

// The room code comes from the URL, so the view streams in after the static shell.
export default function Page() {
  return (
    <Suspense fallback={<FilmLoader />}>
      <RoomView />
    </Suspense>
  );
}
