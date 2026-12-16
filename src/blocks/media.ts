import type { ImageBlock, VideoBlock, VideoChapter } from "../types.ts";
import { esc, formatTimestamp, safeMediaSrc } from "../lib/dom.ts";
import { inline } from "../lib/prose.ts";

export interface VideoRenderInput {
  src: string;
  poster?: string;
  alt?: string;
  caption?: string;
  chapters?: VideoChapter[];
}

export interface ImageRenderInput {
  src: string;
  alt: string;
  caption?: string;
}

export function renderVideoFigure(video: VideoRenderInput, key: string): string {
  const src = safeMediaSrc(video.src);
  if (!src) return `<p class="cc-empty">Unsupported video source.</p>`;
  const poster = video.poster ? safeMediaSrc(video.poster) : null;
  const preload = poster ? "metadata" : "auto";
  const chapters = video.chapters?.length
    ? [...video.chapters].sort((a, b) => a.at - b.at)
    : [];
  const chapterNav = chapters.length
    ? `<nav class="cc-chapters" aria-label="Video chapters" data-cc-chapters="${esc(key)}">${chapters
        .map(
          (ch, idx) =>
            `<button type="button" class="cc-chapter${idx === 0 ? " on" : ""}" data-cc-seek="${esc(key)}" data-cc-at="${esc(ch.at)}" aria-pressed="${idx === 0 ? "true" : "false"}"><time>${esc(formatTimestamp(ch.at))}</time><span>${esc(ch.label)}</span></button>`,
        )
        .join("")}</nav>`
    : "";
  const cap = video.caption ? `<figcaption>${inline(video.caption)}</figcaption>` : "";
  return `<figure class="cc-visual cc-media-figure cc-video-figure" data-key="vidfig-${esc(key)}"><div class="cc-video-frame"><video class="cc-video" controls playsinline preload="${preload}" src="${esc(src)}"${poster ? ` poster="${esc(poster)}"` : ' data-cc-auto-poster="1"'}${video.alt ? ` aria-label="${esc(video.alt)}"` : ""} data-key="vid-${esc(key)}" data-cc-video="${esc(key)}" data-preserve></video></div>${chapterNav}${cap}</figure>`;
}

export function renderImageFigure(image: ImageRenderInput, key: string): string {
  const src = safeMediaSrc(image.src);
  if (!src) return `<p class="cc-empty">Unsupported image source.</p>`;
  const cap = image.caption ? `<figcaption>${inline(image.caption)}</figcaption>` : "";
  return `<figure class="cc-visual cc-media-figure cc-image-figure" data-key="imgfig-${esc(key)}"><button type="button" class="cc-image-trigger" data-cc-zoom-src="${esc(src)}" data-cc-zoom-alt="${esc(image.alt)}"${image.caption ? ` data-cc-zoom-caption="${esc(image.caption)}"` : ""} aria-label="Inspect image: ${esc(image.alt)}"><img class="cc-image" src="${esc(src)}" alt="${esc(image.alt)}" loading="lazy" decoding="async" /></button>${cap}</figure>`;
}

export function renderVideoBlock(block: VideoBlock, key: string): string {
  return renderVideoFigure(block, key);
}

export function renderImageBlock(block: ImageBlock, key: string): string {
  return renderImageFigure(block, key);
}
