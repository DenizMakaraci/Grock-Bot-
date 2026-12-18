const REEL_URL = /^https?:\/\/(?:www\.)?instagram\.com\/(?:reel|reels)\/[A-Za-z0-9_-]+\/?(?:\?.*)?$/i;

export function isInstagramReelUrl(value: string): boolean {
  return REEL_URL.test(value.trim());
}

export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

const VIDEO_TYPES = new Set(["video/mp4", "video/quicktime", "video/webm", "video/x-m4v"]);

export function validateVideoFile(file: File): string | null {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const extensionOk = extension === "mp4" || extension === "mov" || extension === "webm";
  if (file.type && !VIDEO_TYPES.has(file.type) && !extensionOk) {
    return "Use an MP4, MOV, or WebM file.";
  }
  if (!file.type && !extensionOk) {
    return "Use an MP4, MOV, or WebM file.";
  }
  if (file.size > MAX_VIDEO_BYTES) {
    return "That video is over 100 MB.";
  }
  if (file.size <= 0) {
    return "That file is empty.";
  }
  return null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
