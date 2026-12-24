import { PlogElement } from '../types';

/** 允许元素宽/高溢出的最大百分比（相对于画布宽/高，300% = 3 倍画布尺度） */
export const MAX_ELEMENT_SIZE_PCT = 300;

/** 中大尺寸元素在画布内至少保留的可见百分比，保证随时能拖回来 */
export const MIN_VISIBLE_PCT = 8;

export interface PositionBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

function getMinVisible(visualSizePct: number): number {
  const safe = Math.max(0, visualSizePct);
  if (safe <= MIN_VISIBLE_PCT * 2) {
    return Math.min(MIN_VISIBLE_PCT, safe * 0.5);
  }
  return MIN_VISIBLE_PCT;
}

/**
 * 基于元素未缩放尺寸 (wPct, hPct)、缩放 (scale)、旋转 (rotation°) 与画布宽高比 (canvasAspect)，
 * 计算居中 transform-origin: 50% 50% 下允许的左上角 (x%, y%) 边界。
 * 允许向画布四边溢出，同时保证元素包围盒始终在 [0, 100] 画布内保留可见、可拖拽区域。
 */
export function getPositionBoundsForSize(
  wPct: number,
  hPct: number,
  scale = 1,
  rotation = 0,
  canvasAspect = 3 / 4
): PositionBounds {
  const safeW = Number.isFinite(wPct) && wPct > 0 ? wPct : 12;
  const safeH = Number.isFinite(hPct) && hPct > 0 ? hPct : 12;
  const safeScale = Number.isFinite(scale) && scale > 0 ? scale : 1;
  const safeAspect = Number.isFinite(canvasAspect) && canvasAspect > 0 ? canvasAspect : 3 / 4;
  const rad = ((Number.isFinite(rotation) ? rotation : 0) * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));

  // 归一化到「画布高度 = 1、画布宽度 = canvasAspect」的等比空间计算旋转后 AABB
  const hw = ((safeW / 100) * safeAspect * safeScale) / 2;
  const hh = ((safeH / 100) * safeScale) / 2;
  const rHw = hw * cos + hh * sin;
  const rHh = hw * sin + hh * cos;

  const visW = ((2 * rHw) / safeAspect) * 100;
  const visH = 2 * rHh * 100;

  const minVisX = getMinVisible(visW);
  const minVisY = getMinVisible(visH);

  const minX = Number((minVisX - visW / 2 - safeW / 2).toFixed(2));
  const maxX = Number((100 - minVisX + visW / 2 - safeW / 2).toFixed(2));
  const minY = Number((minVisY - visH / 2 - safeH / 2).toFixed(2));
  const maxY = Number((100 - minVisY + visH / 2 - safeH / 2).toFixed(2));

  return { minX, maxX, minY, maxY };
}

/**
 * 使用精确尺寸（例如 DOM 实测或已确定比例）钳制元素位置 (x%, y%)。
 */
export function clampPositionWithSize(
  x: number,
  y: number,
  wPct: number,
  hPct: number,
  scale = 1,
  rotation = 0,
  canvasAspect = 3 / 4
): { x: number; y: number } {
  const { minX, maxX, minY, maxY } = getPositionBoundsForSize(
    wPct,
    hPct,
    scale,
    rotation,
    canvasAspect
  );
  const safeX = Number.isFinite(x) ? x : 0;
  const safeY = Number.isFinite(y) ? y : 0;
  return {
    x: Number(Math.min(maxX, Math.max(minX, safeX)).toFixed(2)),
    y: Number(Math.min(maxY, Math.max(minY, safeY)).toFixed(2)),
  };
}

function parseAspectRatioString(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parts = raw.split(':').map(Number);
  if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) {
    return parts[0] / parts[1];
  }
  return fallback;
}

/**
 * 在无直接 DOM 测量（如属性面板数值输入/滑块/缩放提交）时，结合画布宽高比估算元素的宽/高百分比。
 */
export function estimateElementSizePct(
  element: PlogElement,
  canvasAspect = 3 / 4
): { widthPct: number; heightPct: number } {
  const safeAspect = Number.isFinite(canvasAspect) && canvasAspect > 0 ? canvasAspect : 3 / 4;

  if (element.type === 'image' || element.type === 'asset') {
    const widthPct = element.widthPct ?? (element.type === 'asset' ? 20 : 50);
    if (element.aspectRatio && element.aspectRatio > 0) {
      const heightPct = (widthPct * safeAspect) / element.aspectRatio;
      return { widthPct, heightPct };
    }
    return { widthPct, heightPct: element.heightPct ?? 40 };
  }

  if (element.type === 'device') {
    const widthPct = element.widthPct ?? 46;
    const model = element.deviceModel || 'iphone-pro';
    const isLandscape = element.deviceOrientation === 'landscape';
    let deviceAspect = 0.485;
    if (model === 'iphone-pro') {
      deviceAspect = isLandscape ? 2.06 : 0.485;
    } else if (model === 'ipad-pro') {
      deviceAspect = isLandscape ? 1.33 : 0.75;
    } else if (model === 'macbook-pro') {
      deviceAspect = 1.48;
    } else if (model === 'studio-display') {
      deviceAspect = 1.34;
    } else if (model === 'mac-window') {
      const winAspect = parseAspectRatioString(element.deviceWindowAspect, 1.6);
      deviceAspect = winAspect * 0.92;
    }
    return {
      widthPct,
      heightPct: (widthPct * safeAspect) / deviceAspect,
    };
  }

  if (element.type === 'stack') {
    const widthPct = element.widthPct ?? 44;
    const cardAspect = parseAspectRatioString(element.stackCardAspect, 3 / 4);
    return {
      widthPct,
      heightPct: (widthPct * safeAspect) / cardAspect,
    };
  }

  if (element.type === 'collage') {
    const widthPct = element.widthPct ?? 72;
    const collageAspect = parseAspectRatioString(element.collageAspect, 1);
    return {
      widthPct,
      heightPct: (widthPct * safeAspect) / collageAspect,
    };
  }

  if (element.type === 'artcard') {
    const widthPct = element.widthPct ?? 64;
    const cardAspect =
      element.artCardAspect && element.artCardAspect !== 'auto'
        ? parseAspectRatioString(element.artCardAspect, 0.68)
        : 0.68;
    return {
      widthPct,
      heightPct: (widthPct * safeAspect) / cardAspect,
    };
  }

  const widthPct =
    element.widthPct ??
    (element.type === 'annotation'
      ? 32
      : element.type === 'headline' || element.type === 'memo'
      ? 60
      : element.type === 'text' || element.type === 'longtext'
      ? 50
      : 24);

  if (element.heightPct !== undefined && element.heightPct > 0) {
    return { widthPct, heightPct: element.heightPct };
  }

  // 文字/标题等自适应高度元素：按行数和字号做宽裕估算（假设基准画布高度 640px）
  if (
    element.type === 'text' ||
    element.type === 'longtext' ||
    element.type === 'headline' ||
    element.type === 'memo' ||
    element.type === 'annotation'
  ) {
    const baseH = 640;
    const baseW = baseH * safeAspect;
    const fontSize = element.fontSize ?? 18;
    const lineHeight = element.lineHeight ?? 1.6;
    const text = element.content || '';
    const explicitLines = Math.max(1, text.split(/\r?\n/).length);
    const approxCharsPerLine = Math.max(4, Math.floor(((widthPct / 100) * baseW) / fontSize));
    const wrappedLines = Math.max(
      explicitLines,
      Math.ceil(Math.max(1, text.length) / approxCharsPerLine)
    );
    const estPxH = Math.max(36, wrappedLines * fontSize * lineHeight + 24);
    return {
      widthPct,
      heightPct: (estPxH / baseH) * 100,
    };
  }

  return { widthPct, heightPct: 14 };
}

export function getElementPositionBounds(
  element: PlogElement,
  canvasAspect = 3 / 4
): PositionBounds {
  const { widthPct, heightPct } = estimateElementSizePct(element, canvasAspect);
  return getPositionBoundsForSize(
    widthPct,
    heightPct,
    element.scale ?? 1,
    element.rotation ?? 0,
    canvasAspect
  );
}

export function clampElementPositionByEstimate(
  element: PlogElement,
  canvasAspect = 3 / 4
): { x: number; y: number } {
  const { widthPct, heightPct } = estimateElementSizePct(element, canvasAspect);
  return clampPositionWithSize(
    element.x,
    element.y,
    widthPct,
    heightPct,
    element.scale ?? 1,
    element.rotation ?? 0,
    canvasAspect
  );
}
