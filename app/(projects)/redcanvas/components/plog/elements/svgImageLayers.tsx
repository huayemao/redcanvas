'use client';

import React from 'react';
import { PlogElement as PlogElementType } from '../../../types';
import { useRecoloredSvg } from '../../../lib/svgRecolor';

/** 仅远程 http(s) URL 需要 crossOrigin="anonymous"，避免对 data: / blob: 施加无意义且易报错的 CORS 限制 */
export function isRemoteUrl(url?: string | null): boolean {
  return typeof url === 'string' && /^https?:\/\//i.test(url);
}

/** objectFit → CSS mask-size 映射 */
export function maskSizeOf(fit?: PlogElementType['objectFit']): string {
  switch (fit) {
    case 'cover':
      return 'cover';
    case 'fill':
      return '100% 100%';
    case 'none':
      return 'auto';
    default:
      return 'contain';
  }
}

/** 用图源做遮罩、以指定颜色填充的单色剪影层（flat 模式下使用） */
export function TintedSvgLayer({
  url,
  color,
  fit,
}: {
  url: string;
  color: string;
  fit?: PlogElementType['objectFit'];
}) {
  const size = maskSizeOf(fit);
  const style: React.CSSProperties = {
    width: '100%',
    height: '100%',
    backgroundColor: color,
    WebkitMaskImage: `url("${url}")`,
    maskImage: `url("${url}")`,
    WebkitMaskSize: size,
    maskSize: size,
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center',
    maskPosition: 'center',
  };
  return <div className="w-full h-full block" style={style} />;
}

/** 智能分层调色 SVG 渲染层（tonal 默认模式，保留黑白灰度、阴影、虚线与公式细节） */
export function RecoloredSvgImage({
  url,
  fgColor,
  invert,
  bgColor,
  shadingDepth,
  fit,
  onError,
}: {
  url: string;
  fgColor?: string | null;
  invert?: boolean;
  bgColor?: string;
  shadingDepth?: number;
  fit?: PlogElementType['objectFit'];
  onError?: React.ReactEventHandler<HTMLImageElement>;
}) {
  const { url: finalUrl } = useRecoloredSvg(url, fgColor, { invert, bgColor, shadingDepth });
  return (
    <img
      src={finalUrl}
      crossOrigin={isRemoteUrl(finalUrl) ? 'anonymous' : undefined}
      alt=""
      className="w-full h-full block"
      style={{ objectFit: fit || 'contain' }}
      draggable={false}
      onError={onError}
    />
  );
}

/**
 * 自愈机制：若加载失败的图源为 blob: URL 且实际是 SVG（如旧快照导入或缺少 MIME），
 * 尝试读取并转为标准 data:image/svg+xml Data URL 写回 store。
 */
export function tryRecoverBlobSvg(
  src: string | undefined,
  onRecovered: (dataUrl: string) => void,
  onFallback?: () => void
): void {
  if (!src || !src.startsWith('blob:')) {
    onFallback?.();
    return;
  }
  fetch(src)
    .then((res) => res.blob())
    .then(async (blob) => {
      const text = await blob.slice(0, 300).text();
      if (text.includes('<svg') || text.includes('<?xml')) {
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = String(reader.result || '');
          if (dataUrl) {
            onRecovered(dataUrl);
            return;
          }
          onFallback?.();
        };
        reader.onerror = () => onFallback?.();
        reader.readAsDataURL(blob);
        return;
      }
      onFallback?.();
    })
    .catch(() => onFallback?.());
}

/** 元素专属材质噪点遮罩（image / asset 共用） */
export function ElementTextureOverlay({ element }: { element: PlogElementType }) {
  if (!element.textureUrl) return null;
  return (
    <div
      className="absolute inset-0 pointer-events-none z-10 transition-opacity duration-200"
      style={{
        backgroundImage: `url("${element.textureUrl}")`,
        backgroundRepeat: 'repeat',
        backgroundSize: `${element.textureSize || 280}px`,
        mixBlendMode: (element.textureBlendMode || 'normal') as React.CSSProperties['mixBlendMode'],
        opacity: element.textureOpacity ?? 0.6,
      }}
    />
  );
}
