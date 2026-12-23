'use client';

import React from 'react';
import { PlogElement as PlogElementType } from '../../../types';
import { resolveFontClass, mixColorAlpha } from '../elementUtils';

interface StickerElementBlockProps {
  element: PlogElementType;
  fontClassName: string;
  textInlines: React.CSSProperties;
}

/** 高亮贴纸：荧光记号笔 —— accent 半透明色块 + accent 实心文字（同色相） */
export const StickerElementBlock: React.FC<StickerElementBlockProps> = ({
  element,
  fontClassName,
  textInlines,
}) => {
  return (
    <div
      className={`inline-block font-bold whitespace-nowrap ${resolveFontClass(
        element.fontFamily,
        fontClassName
      )}`}
      style={{
        backgroundColor: mixColorAlpha(element.bgColor || '#ff601a', 0.35),
        padding: '1px 6px',
        borderRadius: '3px',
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
