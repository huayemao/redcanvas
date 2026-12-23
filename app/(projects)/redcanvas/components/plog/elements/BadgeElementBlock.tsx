'use client';

import React from 'react';
import { PlogElement as PlogElementType, ExtractedColors } from '../../../types';
import { shadowOf, resolveFontClass, mixColorAlpha } from '../elementUtils';

interface BadgeElementBlockProps {
  element: PlogElementType;
  fontClassName: string;
  textInlines: React.CSSProperties;
  extractedColors: ExtractedColors | null;
}

/** 步骤徽章：实心胶囊 + 编号圆点（用于分步说明） */
export const BadgeElementBlock: React.FC<BadgeElementBlockProps> = ({
  element,
  fontClassName,
  textInlines,
  extractedColors,
}) => {
  // 永远深底亮字：bg → badgeBg（永远深色），text → badgeText（永远浅色）
  const badgeColor = element.color || extractedColors?.badgeText || '#F5F1E8';
  const badgeBg = element.bgColor || extractedColors?.badgeBg || '#1C1917';
  // 边框：与背景不同色 —— 用文字色 40% 透明度（亮文字 → 亮边框半透明，与深底对比明显）
  const badgeBorder = element.borderColor || mixColorAlpha(badgeColor, 0.4);

  return (
    <div
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-black backdrop-blur-md border whitespace-nowrap ${resolveFontClass(
        element.fontFamily,
        fontClassName
      )}`}
      style={{
        backgroundColor: badgeBg,
        color: badgeColor,
        borderWidth: `${element.borderWidth ?? 2}px`,
        borderColor: badgeBorder,
        borderStyle: 'solid',
        boxShadow: shadowOf(element.shadowLevel ?? 1),
        whiteSpace: 'nowrap',
        ...textInlines,
      }}
    >
      {element.badgeNumber && (
        <span
          className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0"
          style={{
            background: 'rgba(255,255,255,0.22)',
            border: '1px solid rgba(255,255,255,0.35)',
          }}
        >
          {element.badgeNumber}
        </span>
      )}
      <span className="whitespace-nowrap">{element.content}</span>
    </div>
  );
};
