'use client';

import React from 'react';
import { PlogElement as PlogElementType } from '../../../types';
import { resolveFontClass, mixColorAlpha } from '../elementUtils';
import { getColorLuminance, parseRgbColor } from '../../../lib/svgRecolor';
import { resolveFlatInkColor, type ThemeStyleId } from '../../../lib/themeStyle';

interface StickerElementBlockProps {
  element: PlogElementType;
  fontClassName: string;
  textInlines: React.CSSProperties;
  effectiveBg?: string;
  themeStyle?: ThemeStyleId;
}

/** 高亮贴纸：默认风荧光记号笔；扁平风实色描边小签 */
export const StickerElementBlock: React.FC<StickerElementBlockProps> = ({
  element,
  fontClassName,
  textInlines,
  effectiveBg,
  themeStyle = 'default',
}) => {
  const isFlat = themeStyle === 'flat';
  const isDarkBg = effectiveBg
    ? getColorLuminance(parseRgbColor(effectiveBg) || [245, 245, 245]) < 0.45
    : false;
  const flatInk = resolveFlatInkColor(isDarkBg);
  const baseBg = element.bgColor || '#ff601a';

  return (
    <div
      className={`inline-block font-bold whitespace-nowrap ${resolveFontClass(
        element.fontFamily,
        fontClassName
      )}`}
      style={{
        backgroundColor: isFlat ? baseBg : mixColorAlpha(baseBg, 0.35),
        padding: isFlat ? '2px 8px' : '1px 6px',
        borderRadius: isFlat ? '5px' : '3px',
        border: isFlat ? `1.5px solid ${flatInk}` : undefined,
        boxShadow: 'none',
        lineHeight: 1.25,
        whiteSpace: 'nowrap',
        ...textInlines,
      }}
    >
      <span className="whitespace-nowrap">{element.content}</span>
    </div>
  );
};
