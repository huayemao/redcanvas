'use client';

import React from 'react';
import { PlogElement as PlogElementType } from '../../../types';
import { shadowOf, resolveFontClass } from '../elementUtils';
import { getColorLuminance, parseRgbColor } from '../../../lib/svgRecolor';
import {
  isSubtleBorderColor,
  resolveFlatInkColor,
  themeShadow,
  type ThemeStyleId,
} from '../../../lib/themeStyle';

interface TagElementBlockProps {
  element: PlogElementType;
  fontClassName: string;
  textInlines: React.CSSProperties;
  effectiveBg?: string;
  themeStyle?: ThemeStyleId;
}

/** 标签：描边幽灵风格 + # 前缀（区别于实心 badge） */
export const TagElementBlock: React.FC<TagElementBlockProps> = ({
  element,
  fontClassName,
  textInlines,
  effectiveBg,
  themeStyle = 'default',
}) => {
  const isFlat = themeStyle === 'flat';
  const isDarkBg = effectiveBg
    ? getColorLuminance(parseRgbColor(effectiveBg) || [245, 245, 245]) < 0.45
    : true;
  const flatInk = resolveFlatInkColor(isDarkBg);
  const strokeWidth = isFlat
    ? Math.max(1.5, element.borderWidth ?? 1.5)
    : element.borderWidth ?? 1;
  const strokeColor = isFlat
    ? isSubtleBorderColor(element.borderColor)
      ? flatInk
      : element.borderColor || flatInk
    : element.borderColor || 'rgba(255,255,255,0.4)';

  return (
    <div
      className={`inline-flex items-center gap-0.5 px-2.5 py-1 rounded-md text-[11px] font-semibold tracking-wide whitespace-nowrap ${resolveFontClass(
        element.fontFamily,
        fontClassName
      )}`}
      style={{
        backgroundColor: element.bgColor || 'transparent',
        color: element.color || (isFlat ? flatInk : '#ffffff'),
        border: `${strokeWidth}px solid ${strokeColor}`,
        boxShadow: themeShadow(themeStyle, shadowOf(element.shadowLevel ?? 0)),
        whiteSpace: 'nowrap',
        ...textInlines,
      }}
    >
      <span className="opacity-60 font-black">#</span>
      <span className="whitespace-nowrap">{element.content}</span>
    </div>
  );
};
