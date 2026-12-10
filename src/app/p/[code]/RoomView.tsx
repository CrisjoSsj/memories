"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Centered } from "@/components/Centered";
import { Premiere } from "@/components/Premiere";
import { errorKeyOf, type ErrorKey } from "@/lib/errors";
import { useT } from "@/lib/i18n";
import { listMessages } from "@/lib/rooms";
import type { Message } from "@/lib/types";
import { useRoom } from "@/lib/useRoom";
import { FilmLoader } from "@/components/FilmLoader";

type MessagesState =
  | { status: "loading" }
  | { status: "error"; errorKey: ErrorKey }
  | { status: "ready"; messages: Message[] };

export default function PremierePage() {
  const { code } = useParams<{ code: string }>();
  const [state] = useRoom(code);
  const [messagesState, setMessagesState] = useState<MessagesState>({
    status: "loading",
  });

  const { t } = useT();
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
        (err: unknown) =>
          isActive &&
          setMessagesState({ status: "error", errorKey: errorKeyOf(err) }),
      );
    return () => {
      isActive = false;
    };
  }, [room, isClosed]);

  if (state.status === "loading")
    return <Centered title={t.states.dimming} />;
  if (state.status === "error")
    return (
      <Centered title={t.states.connectionTrouble}>
        {t.errors[state.errorKey]}
      </Centered>
    );
  if (!room) return <Centered title={t.states.premiereMissing} />;
  if (!isClosed) {
    return (
      <Centered title={t.states.premiereNotStarted}>
        <p className="opacity-80">{t.states.premiereNotStartedBody}</p>
      </Centered>
    );
  }
  if (messagesState.status === "loading")
    return <FilmLoader label={t.states.rolling} />;
  if (messagesState.status === "error") {
    return (
      <Centered title={t.states.connectionTrouble}>
        {t.errors[messagesState.errorKey]}
      </Centered>
    );
  }
  return <Premiere room={room} messages={messagesState.messages} />;
}
