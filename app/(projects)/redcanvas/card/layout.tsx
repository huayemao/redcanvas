import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '收藏卡片工坊 · 艺术杂志卡片生成器',
  description:
    'RedCanvas 收藏卡片工坊：三栏杂志、复古海报、社交动态、竖排古诗、暖橘编辑与古典画册六大版式，与卡纸色板自由组合，支持图片智能提色与 Markdown 排版。',
  keywords: ['收藏卡片', '杂志卡片', '复古海报', 'Markdown卡片', '图片提色', 'RedCanvas', '花野猫'],
  openGraph: {
    title: '收藏卡片工坊 · 艺术杂志卡片生成器 - RedCanvas',
    description: '六大版式与卡纸色板自由组合，支持图片智能提色、Markdown 排版与透明底高清导出。',
    type: 'website',
  },
};

export default function CardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
