const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const startsWith = (bytes: Uint8Array, signature: number[], at = 0) =>
  signature.every((b, i) => bytes[at + i] === b);

/** Decides the type from the content. The file name must agree with it. */
export function resumeType(name: string, bytes: Uint8Array): { ext: string; type: string } | null {
  const ext = name.toLowerCase().split(".").pop();
  if (ext === "pdf" && startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) return { ext, type: "application/pdf" };
  const zip = startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]);
  if (ext === "docx" && zip && Buffer.from(bytes).includes("word/document.xml")) return { ext, type: DOCX };
  return null;
}

export function imageType(bytes: Uint8Array): { ext: string; type: string } | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return { ext: "jpg", type: "image/jpeg" };
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47])) return { ext: "png", type: "image/png" };
  const riff = startsWith(bytes, [0x52, 0x49, 0x46, 0x46]);
  if (riff && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return { ext: "webp", type: "image/webp" };
  return null;
}
