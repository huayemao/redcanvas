import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'RedCanvas Studio · 在线 Plog 图文排版编辑器',
  description:
    'RedCanvas 完整自由画布编辑器：支持图片自动提色、Markdown 与数学公式排版、设备样机、收藏卡片、宫格拼图与多页导出。',
  keywords: ['Plog编辑器', '小红书封面', '图文排版', 'Markdown笔记', 'RedCanvas', '花野猫'],
  openGraph: {
    title: 'RedCanvas Studio · 在线 Plog 图文排版编辑器',
    description: '自由画布图文排版编辑器，支持智能提色、多种复合控件与高清无水印导出。',
    type: 'website',
  },
};

export default function StudioAppLayout({ children }: { children: React.ReactNode }) {
  return children;
}
