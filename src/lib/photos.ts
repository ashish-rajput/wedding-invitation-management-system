import type { WebsiteDetails } from "../templates/types";
import { supabase } from "./supabase";

const BUCKET = "invitation-photos";
const WIDTH = 600;
const HEIGHT = 800;

/** Crops to the portrait shape and shrinks. Redrawing also drops the photo's location data. */
async function preparePhoto(file: File): Promise<Blob> {
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");
  const scale = Math.max(WIDTH / image.width, HEIGHT / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  context.fillStyle = "#f5d8bd";
  context.fillRect(0, 0, WIDTH, HEIGHT);
  // Faces are usually above the middle, so tall photos lose more from the bottom.
  context.drawImage(image, (WIDTH - width) / 2, (HEIGHT - height) * 0.3, width, height);
  image.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not prepare the photo"))),
      "image/jpeg",
      0.85,
    ),
  );
}

/** Uploads a photo and returns its path, or a message the customer can act on. */
export async function uploadPhoto(file: File): Promise<{ path: string } | { problem: string }> {
  let photo: Blob;
  try {
    photo = await preparePhoto(file);
  } catch {
    return { problem: "This file can't be opened as a photo. Please try a JPG or PNG." };
  }
  try {
    const { data } = await supabase!.auth.getSession();
    // A new name each time, so guests keep the published photo until the next publish.
    const path = `${data.session?.user.id}/${crypto.randomUUID()}.jpg`;
    const { error } = await supabase!.storage
      .from(BUCKET)
      .upload(path, photo, { contentType: "image/jpeg", cacheControl: "31536000" });
    if (error) throw error;
    return { path };
  } catch (error) {
    console.error(error);
    return { problem: "We couldn't upload your photo. Check your connection and try again." };
  }
}

export const photoUrl = (path?: string) =>
  path && supabase ? supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl : null;

/** Deletes the photos used by an invitation's saved and published copies. */
export async function deletePhotos(...copies: (WebsiteDetails | null | undefined)[]) {
  const paths = copies.flatMap((details) => [details?.bridePhoto, details?.groomPhoto]);
  const unique = [...new Set(paths.filter((path): path is string => Boolean(path)))];
  if (unique.length === 0) return;
  const { error } = await supabase!.storage.from(BUCKET).remove(unique);
  if (error) throw error;
}
