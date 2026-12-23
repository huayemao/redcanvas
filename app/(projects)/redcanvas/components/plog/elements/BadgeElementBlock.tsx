'use client';

import React from 'react';
import { PlogElement as PlogElementType, ExtractedColors } from '../../../types';
import { shadowOf, resolveFontClass, mixColorAlpha } from '../elementUtils';
import { getColorLuminance, parseRgbColor } from '../../../lib/svgRecolor';
import {
  isSubtleBorderColor,
  resolveFlatInkColor,
  themeShadow,
  type ThemeStyleId,
} from '../../../lib/themeStyle';

interface BadgeElementBlockProps {
  element: PlogElementType;
  fontClassName: string;
  textInlines: React.CSSProperties;
  extractedColors: ExtractedColors | null;
  effectiveBg?: string;
  themeStyle?: ThemeStyleId;
}

/** 步骤徽章：实心胶囊 + 编号圆点（用于分步说明） */
export const BadgeElementBlock: React.FC<BadgeElementBlockProps> = ({
  element,
  fontClassName,
  textInlines,
  extractedColors,
  effectiveBg,
  themeStyle = 'default',
}) => {
  const isFlat = themeStyle === 'flat';
  const isDarkBg = effectiveBg
    ? getColorLuminance(parseRgbColor(effectiveBg) || [245, 245, 245]) < 0.45
    : false;
  const flatInk = resolveFlatInkColor(isDarkBg);

  // 永远深底亮字：bg → badgeBg（永远深色），text → badgeText（永远浅色）
  const badgeColor = element.color || extractedColors?.badgeText || '#F5F1E8';
  const badgeBg = element.bgColor || extractedColors?.badgeBg || '#1C1917';
  // 边框：扁平风使用实线对比描边，默认风使用文字色半透明描边
  const badgeBorder = isFlat
    ? isSubtleBorderColor(element.borderColor)
      ? flatInk
      : element.borderColor || flatInk
    : element.borderColor || mixColorAlpha(badgeColor, 0.4);

  return (
    <div
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-black border whitespace-nowrap ${
        isFlat ? '' : 'backdrop-blur-md'
      } ${resolveFontClass(element.fontFamily, fontClassName)}`}
      style={{
        backgroundColor: badgeBg,
        color: badgeColor,
        borderWidth: `${element.borderWidth ?? 2}px`,
        borderColor: badgeBorder,
        borderStyle: 'solid',
        boxShadow: themeShadow(themeStyle, shadowOf(element.shadowLevel ?? 1)),
        whiteSpace: 'nowrap',
        ...textInlines,
      }}
    >
      {element.badgeNumber && (
        <span
          className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0"
          style={{
            background: isFlat ? badgeColor : 'rgba(255,255,255,0.22)',
            color: isFlat ? badgeBg : undefined,
            border: isFlat ? 'none' : '1px solid rgba(255,255,255,0.35)',
          }}
        >
          {element.badgeNumber}
        </span>
      )}
      <span className="whitespace-nowrap">{element.content}</span>
    </div>
  );
};
