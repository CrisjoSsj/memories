import { Suspense } from "react";
import { Centered } from "@/components/Centered";
import RoomView from "./RoomView";

// The room code comes from the URL, so the view streams in after the static shell.
export default function Page() {
  return (
    <Suspense fallback={<Centered title="Opening the room…" />}>
      <RoomView />
    </Suspense>
  );
}
