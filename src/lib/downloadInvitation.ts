import { createElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import type { InvitationPage, TemplateDefinition } from "../templates/types";
import { buildPdf } from "./pdf";

const OUTPUT_WIDTH = 1080;
const OUTPUT_HEIGHT = 1920;

type Line = { text: string; left: number; top: number };

/** Splits a text node into the lines the browser laid it out on. */
function getLines(node: Text, uppercase: boolean, splitCharacters: boolean): Line[] {
  const lines: Line[] = [];
  const range = document.createRange();
  let lastTop = Number.NEGATIVE_INFINITY;

  for (const { segment, index } of new Intl.Segmenter().segment(node.data)) {
    range.setStart(node, index);
    range.setEnd(node, index + segment.length);
    const rect = Array.from(range.getClientRects())
      .filter((item) => item.width > 0)
      .at(-1);
    if (!rect) continue;

    const text = uppercase ? segment.toUpperCase() : segment;
    const line = lines.at(-1);
    if (line && !splitCharacters && Math.abs(rect.top - lastTop) < 2) {
      line.text += text;
      line.left = Math.min(line.left, rect.left);
    } else {
      lines.push({ text, left: rect.left, top: rect.top });
    }
    lastTop = rect.top;
  }
  return lines;
}

function drawText(ctx: CanvasRenderingContext2D, node: Text, origin: DOMRect, scale: number) {
  const style = getComputedStyle(node.parentElement!);
  const hasSpacing = style.letterSpacing !== "normal" && parseFloat(style.letterSpacing) !== 0;
  const canSpace = "letterSpacing" in ctx;

  ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  if (canSpace) ctx.letterSpacing = hasSpacing ? style.letterSpacing : "0px";
  ctx.fillStyle = style.color;

  // Without canvas letter-spacing (older Safari), place each character on its own.
  const lines = getLines(node, style.textTransform === "uppercase", hasSpacing && !canSpace);
  const ascent = ctx.measureText("M").fontBoundingBoxAscent;
  const shadows = Array.from(
    style.textShadow.matchAll(/(rgba?\([^)]+\)) (\S+)px (\S+)px (\S+)px/g),
  ).reverse();

  for (const line of lines) {
    const x = line.left - origin.left;
    const y = line.top - origin.top + ascent;

    // Draw the glyphs off-canvas so that only their shadow lands on the card.
    for (const [, color, dx, dy, blur] of shadows) {
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowOffsetX = Number(dx) * scale + OUTPUT_WIDTH * 2;
      ctx.shadowOffsetY = Number(dy) * scale;
      ctx.shadowBlur = Number(blur) * scale;
      ctx.fillText(line.text, x - (OUTPUT_WIDTH * 2) / scale, y);
      ctx.restore();
    }
    ctx.fillText(line.text, x, y);
  }
}

function drawOrnamentRules(ctx: CanvasRenderingContext2D, card: Element, origin: DOMRect) {
  card.querySelectorAll(".ornament span").forEach((rule) => {
    const rect = rule.getBoundingClientRect();
    const x = rect.left - origin.left;
    const solid = getComputedStyle(rule).color;
    const clear = solid.replace("rgb(", "rgba(").replace(")", ", 0)");
    const isLast = rule === rule.parentElement!.lastElementChild;
    const gradient = ctx.createLinearGradient(x, 0, x + rect.width, 0);
    gradient.addColorStop(0, isLast ? solid : clear);
    gradient.addColorStop(1, isLast ? clear : solid);
    ctx.fillStyle = gradient;
    ctx.fillRect(x, rect.top - origin.top, rect.width, rect.height);
  });
}

/**
 * Renders a page with its real template off-screen at a fixed size, then paints
 * that layout onto a canvas, so the result is the same on every device.
 */
async function renderPage(template: TemplateDefinition, page: InvitationPage): Promise<Blob> {
  const stage = document.createElement("div");
  stage.className = "export-stage";
  stage.setAttribute("aria-hidden", "true");
  document.body.append(stage);
  const root = createRoot(stage);

  try {
    flushSync(() => root.render(createElement(template.component, { page })));
    const card = stage.querySelector(".invitation-card")!;
    const artwork = card.querySelector<HTMLImageElement>(".invitation-artwork")!;
    card.getBoundingClientRect(); // lay out now, so the fonts it needs start loading
    await Promise.all([artwork.decode(), document.fonts.ready]);

    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT_WIDTH;
    canvas.height = OUTPUT_HEIGHT;
    const ctx = canvas.getContext("2d")!;
    const cover = Math.max(
      OUTPUT_WIDTH / artwork.naturalWidth,
      OUTPUT_HEIGHT / artwork.naturalHeight,
    );
    const width = artwork.naturalWidth * cover;
    const height = artwork.naturalHeight * cover;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(artwork, (OUTPUT_WIDTH - width) / 2, (OUTPUT_HEIGHT - height) / 2, width, height);

    const origin = card.getBoundingClientRect();
    const scale = OUTPUT_WIDTH / origin.width;
    ctx.scale(scale, scale);
    drawOrnamentRules(ctx, card, origin);
    const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) drawText(ctx, walker.currentNode as Text, origin, scale);

    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Could not create the image"))),
        "image/jpeg",
        0.94,
      ),
    );
  } finally {
    root.unmount();
    stage.remove();
  }
}

function saveFile(blob: Blob, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

function toFileName(title: string) {
  return title.replace(/[\\/:*?"<>|]+/g, " ").trim() || "Wedding invitation";
}

export async function downloadPdf(
  template: TemplateDefinition,
  title: string,
  pages: InvitationPage[],
) {
  const images = [];
  for (const page of pages) {
    const blob = await renderPage(template, page);
    images.push({
      jpeg: new Uint8Array(await blob.arrayBuffer()),
      width: OUTPUT_WIDTH,
      height: OUTPUT_HEIGHT,
    });
  }
  saveFile(buildPdf(images), `${toFileName(title)}.pdf`);
}

export async function downloadPageImage(
  template: TemplateDefinition,
  title: string,
  page: InvitationPage,
) {
  saveFile(await renderPage(template, page), `${toFileName(title)} - ${page.label}.jpg`);
}
