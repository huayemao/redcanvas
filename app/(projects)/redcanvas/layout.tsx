import type { Metadata } from 'next';
import './globals.css';
import { APP_CONFIG, SEO_CONFIG } from './config';
import Footer from './components/Footer';
import Navbar from './components/Navbar';

export function generateMetadata(): Metadata {
  return {
    title: {
      default: APP_CONFIG.siteName,
      template: `%s - ${APP_CONFIG.appName}`,
    },
    description: APP_CONFIG.appDescription,
    keywords: APP_CONFIG.keywords,
    authors: [{ name: APP_CONFIG.author }],
    creator: APP_CONFIG.author,
    openGraph: SEO_CONFIG.openGraph,
    twitter: SEO_CONFIG.twitter,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    viewport: 'width=device-width, initial-scale=1',
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('redcanvas-theme');if(t==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`,
          }}
        />
        <link rel="canonical" href={APP_CONFIG.baseUrl} />
        <link rel="dns-prefetch" href="https://fonts.loli.net" />
        <link rel="preconnect" href="https://fonts.loli.net" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://gstatic.loli.net" crossOrigin="anonymous" />
        <link href="https://fonts.loli.net/css2?family=Noto+Sans+SC:wght@400;700;900&family=Noto+Serif+SC:wght@700;900&family=Ma+Shan+Zheng&family=ZCOOL+XiaoWei&family=Zhi+Mang+Xing&family=ZCOOL+KuaiLe&family=Playfair+Display:ital,wght@0,700;1,700&display=swap" rel="stylesheet" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        {/* 霞鹜文楷 — 使用图片中的 CDN */}
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/satouriko/LxgwWenKai_Webfonts@v1.101/dist/LXGWWenKai-Regular.css" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/satouriko/LxgwWenKai_Webfonts@v1.101/dist/LXGWWenKai-Bold.css" crossOrigin="anonymous" />
        {/* 小赖字体 */}
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@chinese-fonts/xiaolai@3.0.0/dist/Xiaolai/result.min.css" crossOrigin="anonymous" />
        {/* 汇文明朝体 */}
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@chinese-fonts/hwmct@3.0.0/dist/%E6%B1%87%E6%96%87%E6%98%8E%E6%9C%9D%E4%BD%93/result.css" crossOrigin="anonymous" />
        {/* 悠哉体 */}
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@chinese-fonts/yozai@3.0.0/dist/Yozai-Regular/result.min.css" crossOrigin="anonymous" />
        {/* 龙藏 */}
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/long-cang/index.css" crossOrigin="anonymous" />
        {/* ZCOOL KuaiLe (fontsource) */}
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/zcool-kuaile/index.css" crossOrigin="anonymous" />
        {/* Noto Sans SC 500 */}
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-sc@500.css" crossOrigin="anonymous" />
        {/* Inter 400/500/700 */}
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/inter@400.css" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/inter@500.css" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/inter@700.css" crossOrigin="anonymous" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content={APP_CONFIG.themeColor} />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
