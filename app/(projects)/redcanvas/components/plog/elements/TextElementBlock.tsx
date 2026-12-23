'use client';

import React, { useMemo } from 'react';
import { PlogElement as PlogElementType, ExtractedColors } from '../../../types';
import { LongTextBody } from '../LongTextBody';
import { mdRenderer, ensureMathBlockParagraph } from '../mathRender';
import type { ThemeStyleId } from '../../../lib/themeStyle';

interface TextElementBlockProps {
  element: PlogElementType;
  fontClassName: string;
  textInlines: React.CSSProperties;
  extractedColors: ExtractedColors | null;
  effectiveBg: string;
  canvasTextColor: string;
  themeStyle?: ThemeStyleId;
}

export const TextElementBlock: React.FC<TextElementBlockProps> = ({
  element,
  fontClassName,
  textInlines,
  extractedColors,
  effectiveBg,
  canvasTextColor,
  themeStyle = 'default',
}) => {
  const renderedMd = useMemo(() => {
    if (!(element.markdownEnabled ?? true)) return '';
    try {
      return mdRenderer.parse(ensureMathBlockParagraph(element.content || ''), {
        async: false,
      }) as string;
    } catch {
      return element.content || '';
    }
  }, [element.content, element.markdownEnabled]);

  return (
    <LongTextBody
      element={element}
      fontClassName={fontClassName}
      textInlines={textInlines}
      extractedColors={extractedColors}
      renderedMd={renderedMd}
      effectiveBg={effectiveBg}
      canvasTextColor={canvasTextColor}
      themeStyle={themeStyle}
    />
  );
};
