"use client";
// Images straight from a phone or camera are often 5–15 MB, but the server takes at most ~4 MB per upload
// (Vercel's request limit). Shrinking them in the browser first keeps every upload small and fast, and
// still sharp: the long side is capped at 2160 px, which is more than a feed or dashboard ever shows.

const MAX_SIDE = 2160;
const TARGET_BYTES = 3 * 1024 * 1024;
const SHRINKABLE = ["image/jpeg", "image/png", "image/webp"]; // GIFs keep their animation, so they're left alone

export async function shrinkImage(file: File): Promise<File> {
  if (!SHRINKABLE.includes(file.type)) return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= TARGET_BYTES) { bitmap.close(); return file; }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  // JPEG for photos; lower the quality step by step until it fits.
  const name = file.name.replace(/\.(png|webp|jpe?g)$/i, "") + ".jpg";
  for (const quality of [0.88, 0.8, 0.7, 0.6]) {
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", quality));
    if (blob && blob.size <= TARGET_BYTES) return new File([blob], name, { type: "image/jpeg" });
  }
  return file; // couldn't make it small enough; the server's message explains the limit
}
