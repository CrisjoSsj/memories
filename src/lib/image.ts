import { AppError } from "./errors";

// Phone photos are shrunk before upload so they go through on slow event wifi.
const MAX_SIDE_PX = 1600;
const JPEG_QUALITY = 0.82;

export async function shrinkPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(
    1,
    MAX_SIDE_PX / Math.max(bitmap.width, bitmap.height),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new AppError("photoRead")),
      "image/jpeg",
      JPEG_QUALITY,
    ),
  );
}
