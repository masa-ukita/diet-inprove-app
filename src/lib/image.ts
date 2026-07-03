"use client";

interface ResizedImage {
  blob: Blob;
  mediaType: string;
}

/**
 * 画像を指定した最大辺のサイズまで縮小し、JPEGに変換する。
 * モバイル回線での通信量とAI解析コストを抑えるため、アップロード前にブラウザ側で実行する。
 */
export async function resizeImage(
  file: File,
  maxDimension = 1280,
  quality = 0.82,
): Promise<ResizedImage> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("この端末では画像の処理に対応していません");
  }
  ctx.drawImage(bitmap, 0, 0, width, height);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", quality);
  });
  if (!blob) {
    throw new Error("画像の変換に失敗しました");
  }

  return { blob, mediaType: "image/jpeg" };
}
