'use client';

import React from 'react';
import { PlogElement as PlogElementType, SHADOW_PRESETS } from '../../types';
import { resolveFontClass } from './elementUtils';
import { getColorLuminance, parseRgbColor } from '../../lib/svgRecolor';
import {
  isSubtleBorderColor,
  resolveFlatInkColor,
  themeShadow,
  type ThemeStyleId,
} from '../../lib/themeStyle';

interface MemoWidgetBlockProps {
  element: PlogElementType;
  fontClassName: string;
  textInlines: React.CSSProperties;
  effectiveBg?: string;
  themeStyle?: ThemeStyleId;
}

export const MemoWidgetBlock: React.FC<MemoWidgetBlockProps> = ({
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

  const textColor = element.color || '#18181b';
  const bgColor = element.bgColor || '#ffffff';
  const borderColor = isFlat
    ? isSubtleBorderColor(element.borderColor)
      ? flatInk
      : element.borderColor || flatInk
    : element.borderColor || 'rgba(0,0,0,0.08)';
  const badgeBg = element.badgeBg || '#18181b';
  const badgeText = element.badgeText || 'NOTE';
  const shadow = themeShadow(themeStyle, SHADOW_PRESETS[element.shadowLevel ?? 2] || 'none');
  const baseSize = element.fontSize ?? 13;

  return (
    <div
      className={`flex flex-col gap-1.5 select-none ${element.widthPct ? 'w-full' : 'w-max max-w-full'} ${resolveFontClass(element.fontFamily, fontClassName)}`}
      style={textInlines}
    >
      {/* 顶部徽章 */}
      {badgeText && (
        <div
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black w-max ${
            isFlat ? '' : 'shadow-sm'
          }`}
          style={{
            backgroundColor: badgeBg,
            color: '#ffffff',
            border: isFlat ? `1.5px solid ${flatInk}` : undefined,
          }}
        >
          <span>{badgeText}</span>
        </div>
      )}

      {/* 卡片正文 */}
      <div
        className={`px-3.5 py-2.5 leading-relaxed w-full whitespace-pre-wrap ${
          isFlat ? 'rounded-xl' : 'rounded-2xl'
        }`}
        style={{
          backgroundColor: bgColor,
          borderColor: borderColor,
          borderStyle: 'solid',
          borderWidth: isFlat ? `${Math.max(2, element.borderWidth ?? 2)}px` : `${element.borderWidth ?? 1}px`,
          color: textColor,
          boxShadow: shadow,
          fontSize: `${baseSize}px`,
        }}
      >
        {element.content || '记录灵感与备忘细节'}
      </div>
    </div>
  );
};
