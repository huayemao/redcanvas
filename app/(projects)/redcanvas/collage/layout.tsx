import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '拼图工坊 · 灵活宫格拼图工具',
  description:
    'RedCanvas 拼图工坊：支持四宫格、九宫格、异形三拼及自定义行列（1×1 至 5×5），自由调节 Padding、Gap、圆角与外框底色，一键导出高清 PNG。',
  keywords: ['拼图工具', '四宫格', '九宫格', '照片拼贴', 'RedCanvas', '花野猫'],
  openGraph: {
    title: '拼图工坊 · 灵活宫格拼图工具 - RedCanvas',
    description: '四宫格、九宫格与自定义行列拼图，自由调节间距与外框一键出图。',
    type: 'website',
  },
};

export default function CollageLayout({ children }: { children: React.ReactNode }) {
  return children;
}
