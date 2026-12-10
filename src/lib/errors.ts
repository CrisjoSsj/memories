// Libraries throw a key instead of text so the UI can show the error in the viewer's language.
export type ErrorKey =
  | "generic"
  | "session"
  | "photoRead"
  | "coverUpload"
  | "createRoom"
  | "openRoom"
  | "loadMessages"
  | "closeRoom"
  | "photoUpload"
  | "videoUpload"
  | "postMessage"
  | "videoTooBig"
  | "authInvalid"
  | "authExists"
  | "authWeak"
  | "authRate"
  | "authGeneric"
  | "authNoSession";

export class AppError extends Error {
  readonly key: ErrorKey;

  constructor(key: ErrorKey) {
    super(key);
    this.name = "AppError";
    this.key = key;
  }
}

export function errorKeyOf(err: unknown): ErrorKey {
  return err instanceof AppError ? err.key : "generic";
}
