import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    absolute: '花野猫的plog模板商店',
  },
  description:
    '花野猫的plog模板商店：精选设备样机、复古艺术收藏卡片、灵活多宫格拼图模板，选择模板即可进入专属工坊一键生成高清图文。',
  keywords: ['花野猫', 'plog模板商店', 'RedCanvas', '拼图模板', '收藏卡片', '设备样机', '小红书排版'],
  openGraph: {
    title: '花野猫的plog模板商店',
    description: '精选设备样机、复古艺术收藏卡片与灵活多宫格拼图模板，进入工坊即刻成图。',
    type: 'website',
  },
};

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return children;
}
