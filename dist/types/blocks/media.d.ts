import type { ImageBlock, VideoBlock, VideoChapter } from "../types.ts";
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
export declare function renderVideoFigure(video: VideoRenderInput, key: string): string;
export declare function renderImageFigure(image: ImageRenderInput, key: string): string;
export declare function renderVideoBlock(block: VideoBlock, key: string): string;
export declare function renderImageBlock(block: ImageBlock, key: string): string;
