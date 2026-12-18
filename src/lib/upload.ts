import { apiFetch } from "./api";

const MAX_SIDE = 1600;

function readAsDataUrl(file: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the image"));
    reader.readAsDataURL(file);
  });
}

async function shrink(file: File) {
  if (file.type === "image/gif") return readAsDataUrl(file);
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export type UploadedImage = { url: string; thumb: string; width?: number; height?: number };

export async function uploadImageFull(file: File) {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file");
  if (file.size > 15 * 1024 * 1024) throw new Error("The image must be smaller than 15 MB");
  const image = await shrink(file);
  return apiFetch<UploadedImage>("/uploads/image", { method: "POST", body: JSON.stringify({ image }) });
}

export async function uploadImage(file: File) {
  return (await uploadImageFull(file)).url;
}
