"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Centered } from "@/components/Centered";
import { Premiere } from "@/components/Premiere";
import { listMessages } from "@/lib/rooms";
import type { Message } from "@/lib/types";
import { useRoom } from "@/lib/useRoom";

type MessagesState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; messages: Message[] };

export default function PremierePage() {
  const { code } = useParams<{ code: string }>();
  const [state] = useRoom(code);
  const [messagesState, setMessagesState] = useState<MessagesState>({
    status: "loading",
  });

  const room = state.status === "ready" ? state.room : null;
  const isClosed = room?.status === "closed";

  useEffect(() => {
    if (!room || !isClosed) return;
    let isActive = true;
    listMessages(room.id)
      .then(
        (messages) =>
          isActive && setMessagesState({ status: "ready", messages }),
      )
      .catch(
        (err: Error) =>
          isActive &&
          setMessagesState({ status: "error", message: err.message }),
      );
    return () => {
      isActive = false;
    };
  }, [room, isClosed]);

  if (state.status === "loading")
    return <Centered title="Dimming the lights…" />;
  if (state.status === "error")
    return <Centered title="Connection trouble">{state.message}</Centered>;
  if (!room) return <Centered title="This premiere doesn't exist" />;
  if (!isClosed) {
    return (
      <Centered title="The premiere hasn't started yet">
        <p className="opacity-80">
          Messages are still arriving. The film premieres as soon as the host
          closes the room.
        </p>
      </Centered>
    );
  }
  if (messagesState.status === "loading")
    return <Centered title="Rolling the film…" />;
  if (messagesState.status === "error") {
    return (
      <Centered title="Connection trouble">{messagesState.message}</Centered>
    );
  }
  return <Premiere room={room} messages={messagesState.messages} />;
}
