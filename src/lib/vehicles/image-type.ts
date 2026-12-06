export type ImageType = {
  mime: "image/jpeg" | "image/png" | "image/webp" | "image/avif";
  extension: "jpg" | "png" | "webp" | "avif";
};

function ascii(bytes: Uint8Array, offset: number, length: number): string {
  return Array.from(bytes.slice(offset, offset + length))
    .map((byte) => String.fromCharCode(byte))
    .join("");
}

function startsWith(bytes: Uint8Array, signature: number[]): boolean {
  return signature.every((value, index) => bytes[index] === value);
}

export function detectImageType(bytes: Uint8Array): ImageType | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) {
    return { mime: "image/jpeg", extension: "jpg" };
  }

  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { mime: "image/png", extension: "png" };
  }

  if (bytes.length >= 12 && ascii(bytes, 0, 4) === "RIFF") {
    if (ascii(bytes, 8, 4) === "WEBP") {
      return { mime: "image/webp", extension: "webp" };
    }
  }

  if (bytes.length >= 16 && ascii(bytes, 4, 4) === "ftyp") {
    const boxSize = new DataView(
      bytes.buffer,
      bytes.byteOffset,
      bytes.byteLength,
    ).getUint32(0, false);
    const end = Math.min(bytes.length, boxSize >= 16 ? boxSize : bytes.length);
    const brands = [ascii(bytes, 8, 4)];

    for (let offset = 16; offset + 4 <= end; offset += 4) {
      brands.push(ascii(bytes, offset, 4));
    }

    if (brands.some((brand) => brand === "avif" || brand === "avis")) {
      return { mime: "image/avif", extension: "avif" };
    }
  }

  return null;
}
