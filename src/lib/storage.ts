import { put } from "@vercel/blob";

export function storageReady() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function storeUpload(file: File, folder: string) {
  if (!storageReady()) throw new Error("storage not configured");
  if (file.size < 1 || file.size > 25_000_000) throw new Error("file too large");
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "").slice(-40) || "upload";
  const blob = await put(`${folder}/${Date.now()}-${safe}`, file, {
    access: "public",
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });
  return blob.url;
}
