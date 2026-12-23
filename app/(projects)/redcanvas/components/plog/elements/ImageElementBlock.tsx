'use client';

import React from 'react';
import { PlogElement as PlogElementType } from '../../../types';
import { shadowOf } from '../elementUtils';
import { getColorLuminance, isSvgSource, parseRgbColor } from '../../../lib/svgRecolor';
import {
  isSubtleBorderColor,
  resolveFlatInkColor,
  themeShadow,
  type ThemeStyleId,
} from '../../../lib/themeStyle';
import {
  isRemoteUrl,
  TintedSvgLayer,
  RecoloredSvgImage,
  tryRecoverBlobSvg,
  ElementTextureOverlay,
} from './svgImageLayers';

interface ImageElementBlockProps {
  element: PlogElementType;
  effectiveFg?: string;
  effectiveBg: string;
  themeStyle?: ThemeStyleId;
  onRecoverImageUrl: (dataUrl: string) => void;
}

export const ImageElementBlock: React.FC<ImageElementBlockProps> = ({
  element,
  effectiveFg,
  effectiveBg,
  themeStyle = 'default',
  onRecoverImageUrl,
}) => {
  const isFlat = themeStyle === 'flat';
  const isDarkBg = getColorLuminance(parseRgbColor(effectiveBg) || [245, 245, 245]) < 0.45;
  const flatInk = resolveFlatInkColor(isDarkBg);
  const borderWidth = isFlat
    ? element.borderWidth === 0
      ? 0
      : Math.max(2, element.borderWidth ?? 2)
    : element.borderWidth ?? 0;
  const borderColor = isFlat
    ? isSubtleBorderColor(element.borderColor)
      ? flatInk
      : element.borderColor || flatInk
    : element.borderColor || 'rgba(0,0,0,0.08)';

  return (
    <div
      className="w-full h-full overflow-hidden"
      style={{
        borderRadius: `${element.borderRadius ?? 16}px`,
        boxShadow: themeShadow(themeStyle, shadowOf(element.shadowLevel ?? 2)),
        border: borderWidth > 0 ? `${borderWidth}px solid ${borderColor}` : undefined,
        background:
          element.bgColor !== undefined && element.bgColor !== ''
            ? element.bgColor
            : element.imageUrl
            ? 'transparent'
            : 'linear-gradient(135deg, rgba(148,163,184,0.18) 0%, rgba(100,116,139,0.28) 100%)',
      }}
    >
      {element.imageUrl ? (
        isSvgSource(element.imageUrl) && effectiveFg && effectiveFg !== 'transparent' ? (
          element.svgColorMode === 'flat' ? (
            <TintedSvgLayer url={element.imageUrl} color={effectiveFg} fit={element.objectFit} />
          ) : (
            <RecoloredSvgImage
              url={element.imageUrl}
              fgColor={effectiveFg}
              invert={element.svgInvert}
              bgColor={effectiveBg}
              shadingDepth={element.svgShadingDepth ?? 1.15}
              fit={element.objectFit}
            />
          )
        ) : (
          <img
            src={element.imageUrl}
            crossOrigin={isRemoteUrl(element.imageUrl) ? 'anonymous' : undefined}
            alt=""
            className="w-full h-full block"
            style={{ objectFit: element.objectFit || 'cover' }}
            draggable={false}
            onError={(e) => {
              const tgt = e.currentTarget;
              const showPlaceholder = () => {
                tgt.style.display = 'none';
                const parent = tgt.parentElement;
                if (parent && !parent.querySelector('[data-plog-placeholder]')) {
                  const holder = document.createElement('div');
                  holder.setAttribute('data-plog-placeholder', 'true');
                  holder.style.cssText =
                    'width:100%;height:100%;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:6px;background:linear-gradient(135deg,#e5e7eb 0%,#cbd5e1 100%);color:#475569;font-family:inherit;';
                  holder.innerHTML =
                    '<div style="font-size:11px;font-weight:800;letter-spacing:0.1em;opacity:0.7">图片加载失败</div><div style="font-size:10px;opacity:0.5">请检查 URL</div>';
                  parent.appendChild(holder);
                }
              };
              tryRecoverBlobSvg(element.imageUrl, onRecoverImageUrl, showPlaceholder);
            }}
          />
        )
      ) : (
        <div
          className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-[10px] font-black tracking-widest"
          style={{
            background: 'linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 50%, #94a3b8 100%)',
            color: '#334155',
          }}
        >
          <div
            className="w-8 h-8 rounded-xl border-2 border-white/60 flex items-center justify-center shadow-sm"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.7), rgba(255,255,255,0.25))',
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-4 h-4"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
          </div>
          <span>图片占位</span>
        </div>
      )}

      <ElementTextureOverlay element={element} />
    </div>
  );
};
