'use client';

import React from 'react';
import { PlogElement as PlogElementType } from '../../../types';
import { shadowOf } from '../elementUtils';
import { isSvgSource, recolorMonochromeSvg } from '../../../lib/svgRecolor';
import { themeShadow, type ThemeStyleId } from '../../../lib/themeStyle';
import {
  isRemoteUrl,
  TintedSvgLayer,
  RecoloredSvgImage,
  tryRecoverBlobSvg,
  ElementTextureOverlay,
} from './svgImageLayers';

interface AssetElementBlockProps {
  element: PlogElementType;
  effectiveFg?: string;
  effectiveBg: string;
  themeStyle?: ThemeStyleId;
  onRecoverImageUrl: (dataUrl: string) => void;
}

export const AssetElementBlock: React.FC<AssetElementBlockProps> = ({
  element,
  effectiveFg,
  effectiveBg,
  themeStyle = 'default',
  onRecoverImageUrl,
}) => {
  return (
    <div
      className="w-full h-full overflow-hidden"
      style={{
        borderRadius: `${element.borderRadius ?? 0}px`,
        boxShadow: themeShadow(themeStyle, shadowOf(element.shadowLevel ?? 0)),
        border: element.borderWidth
          ? `${element.borderWidth}px solid ${element.borderColor || 'rgba(0,0,0,0.08)'}`
          : undefined,
        background:
          element.bgColor !== undefined && element.bgColor !== ''
            ? element.bgColor
            : element.content || element.imageUrl
            ? 'transparent'
            : 'linear-gradient(135deg, rgba(217,70,239,0.12), rgba(99,102,241,0.12))',
      }}
    >
      {element.assetKind === 'vector' ? (
        element.content ? (
          <div
            className="w-full h-full"
            dangerouslySetInnerHTML={{
              __html:
                effectiveFg && effectiveFg !== 'transparent'
                  ? recolorMonochromeSvg(element.content, effectiveFg, {
                      invert: element.svgInvert,
                      bgColor: effectiveBg,
                      shadingDepth: element.svgShadingDepth ?? 1.15,
                      colorMode: element.svgColorMode ?? 'tonal',
                    })
                  : element.content,
            }}
          />
        ) : (
          <div
            className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-[10px] font-black tracking-widest"
            style={{
              background: 'linear-gradient(135deg, #fdf4ff 0%, #e9d5ff 50%, #c4b5fd 100%)',
              color: '#6d28d9',
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-5 h-5"
            >
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="7.5 4.21 12 6.81 16.5 4.21" />
              <polyline points="7.5 19.79 7.5 14.6 3 12" />
              <polyline points="21 12 16.5 14.6 16.5 19.79" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
            <span>图形素材</span>
          </div>
        )
      ) : element.imageUrl ? (
        isSvgSource(element.imageUrl) && effectiveFg && effectiveFg !== 'transparent' ? (
          element.svgColorMode === 'flat' ? (
            <TintedSvgLayer
              url={element.imageUrl}
              color={effectiveFg}
              fit={element.objectFit || 'contain'}
            />
          ) : (
            <RecoloredSvgImage
              url={element.imageUrl}
              fgColor={effectiveFg}
              invert={element.svgInvert}
              bgColor={effectiveBg}
              shadingDepth={element.svgShadingDepth ?? 1.15}
              fit={element.objectFit || 'contain'}
            />
          )
        ) : (
          <img
            src={element.imageUrl}
            crossOrigin={isRemoteUrl(element.imageUrl) ? 'anonymous' : undefined}
            alt=""
            className="w-full h-full block"
            style={{ objectFit: element.objectFit || 'contain' }}
            draggable={false}
            onError={() => {
              tryRecoverBlobSvg(element.imageUrl, onRecoverImageUrl);
            }}
          />
        )
      ) : (
        <div
          className="w-full h-full flex items-center justify-center text-[10px] font-black opacity-60 tracking-widest"
          style={{ color: '#a21caf' }}
        >
          插入素材
        </div>
      )}

      <ElementTextureOverlay element={element} />
    </div>
  );
};
