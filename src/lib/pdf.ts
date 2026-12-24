export type PdfImage = { jpeg: Uint8Array; width: number; height: number };

const PAGE_WIDTH = 405; // points; the height follows each image's aspect ratio

/** Builds a PDF with one full-bleed JPEG per page. */
export function buildPdf(images: PdfImage[]): Blob {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;

  const write = (data: string | Uint8Array) => {
    const bytes = typeof data === "string" ? encoder.encode(data) : data;
    chunks.push(bytes);
    length += bytes.length;
  };
  const writeObject = (id: number, dictionary: string, stream?: Uint8Array) => {
    offsets[id] = length;
    write(`${id} 0 obj\n${dictionary}\n`);
    if (stream) {
      write("stream\n");
      write(stream);
      write("\nendstream\n");
    }
    write("endobj\n");
  };

  // Objects 1 and 2 are the catalog and page tree; each page then uses three.
  const pageId = (index: number) => 3 + index * 3;

  write("%PDF-1.4\n");
  writeObject(1, "<< /Type /Catalog /Pages 2 0 R >>");
  writeObject(
    2,
    `<< /Type /Pages /Count ${images.length} /Kids [${images.map((_, i) => `${pageId(i)} 0 R`).join(" ")}] >>`,
  );

  images.forEach(({ jpeg, width, height }, index) => {
    const id = pageId(index);
    const pageHeight = Number(((PAGE_WIDTH * height) / width).toFixed(2));
    const content = encoder.encode(`q ${PAGE_WIDTH} 0 0 ${pageHeight} 0 0 cm /Im0 Do Q`);

    writeObject(
      id,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${pageHeight}] ` +
        `/Resources << /XObject << /Im0 ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`,
    );
    writeObject(id + 1, `<< /Length ${content.length} >>`, content);
    writeObject(
      id + 2,
      `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`,
      jpeg,
    );
  });

  const xrefOffset = length;
  const size = pageId(images.length);
  write(`xref\n0 ${size}\n0000000000 65535 f \n`);
  for (let id = 1; id < size; id += 1) {
    write(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  }
  write(`trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  return new Blob(chunks as BlobPart[], { type: "application/pdf" });
}
