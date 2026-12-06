import { MAX_UPLOAD_PHOTO_BYTES } from "./options";

export type CompressedImage = {
  blob: Blob;
  width: number;
  height: number;
  extension: "webp" | "jpg";
};

const MAX_EDGE = 2000;
const WEBP_QUALITY = 0.8;
const RETRY_QUALITIES = [0.7, 0.6, 0.5] as const;

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

async function loadBitmap(file: File): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return createImageBitmap(file);
  }
}

export async function compressVehiclePhoto(file: File): Promise<CompressedImage> {
  const bitmap = await loadBitmap(file);
  const longestSide = Math.max(bitmap.width, bitmap.height);
  const scale = longestSide > MAX_EDGE ? MAX_EDGE / longestSide : 1;
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d", { alpha: false });

  if (!context) {
    bitmap.close();
    throw new Error("This browser could not process the photo.");
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  let blob = await canvasToBlob(canvas, "image/webp", WEBP_QUALITY);

  if (!blob || blob.type !== "image/webp") {
    blob = await canvasToBlob(canvas, "image/jpeg", WEBP_QUALITY);
  }

  if (!blob) {
    throw new Error("This browser could not compress the photo.");
  }

  let extension: CompressedImage["extension"] =
    blob.type === "image/webp" ? "webp" : "jpg";

  for (const quality of RETRY_QUALITIES) {
    if (blob.size <= MAX_UPLOAD_PHOTO_BYTES) {
      break;
    }

    const smaller = await canvasToBlob(
      canvas,
      extension === "webp" ? "image/webp" : "image/jpeg",
      quality,
    );

    if (smaller) {
      blob = smaller;
    }
  }

  if (blob.size > MAX_UPLOAD_PHOTO_BYTES) {
    throw new Error(
      "The compressed photo is still over 2 MB. Try a smaller photo.",
    );
  }

  if (blob.type !== "image/webp" && blob.type !== "image/jpeg") {
    extension = "jpg";
  }

  return { blob, width, height, extension };
}
