'use client';

import React from 'react';
import { PlogElement as PlogElementType } from '../../../types';
import { shadowOf, resolveFontClass } from '../elementUtils';

interface TagElementBlockProps {
  element: PlogElementType;
  fontClassName: string;
  textInlines: React.CSSProperties;
}

/** 标签：描边幽灵风格 + # 前缀（区别于实心 badge） */
export const TagElementBlock: React.FC<TagElementBlockProps> = ({
  element,
  fontClassName,
  textInlines,
}) => {
  return (
    <div
      className={`inline-flex items-center gap-0.5 px-2.5 py-1 rounded-md text-[11px] font-semibold tracking-wide whitespace-nowrap ${resolveFontClass(
        element.fontFamily,
        fontClassName
      )}`}
      style={{
        backgroundColor: element.bgColor || 'transparent',
        color: element.color || '#ffffff',
        border: `${element.borderWidth ?? 1}px solid ${
          element.borderColor || 'rgba(255,255,255,0.4)'
        }`,
        boxShadow: shadowOf(element.shadowLevel ?? 0),
        whiteSpace: 'nowrap',
        ...textInlines,
      }}
    >
      <span className="opacity-60 font-black">#</span>
      <span className="whitespace-nowrap">{element.content}</span>
    </div>
  );
};
