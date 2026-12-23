"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Sparkles, Menu, X, Sun, Moon } from 'lucide-react';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const sync = () => setIsDark(document.documentElement.classList.contains('dark'));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle('dark', nextDark);
    try {
      localStorage.setItem('redcanvas-theme', nextDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  };

  return (
    <>
      <nav className="h-16 flex-shrink-0 bg-white/85 dark:bg-[#0a0a0a]/85 backdrop-blur-xl border-b border-black/[0.06] dark:border-white/[0.06] px-6 flex items-center justify-between z-50 transition-colors">
        <Link href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
          <div className="bg-red-500 p-1.5 rounded-lg shadow-lg shadow-red-500/25">
            <Sparkles className="text-white w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-black text-[#1d1d1f] dark:text-white tracking-tight leading-none">
              RedCanvas
            </span>
            <span className="text-[8px] font-black text-[#86868b] dark:text-white/40 uppercase tracking-widest mt-0.5">
              花野猫的Plog排版工具
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            href="/"
            className="text-sm font-medium text-[#6e6e73] dark:text-white/60 hover:text-red-500 dark:hover:text-red-400 transition-colors"
          >
            主页
          </Link>
          <Link
            href="/store"
            className="text-sm font-medium text-[#6e6e73] dark:text-white/60 hover:text-red-500 dark:hover:text-red-400 transition-colors"
          >
            模板商店
          </Link>
          <Link
            href="/blog"
            className="text-sm font-medium text-[#6e6e73] dark:text-white/60 hover:text-red-500 dark:hover:text-red-400 transition-colors"
          >
            博客
          </Link>
          <Link
            href="/about"
            className="text-sm font-medium text-[#6e6e73] dark:text-white/60 hover:text-red-500 dark:hover:text-red-400 transition-colors"
          >
            关于
          </Link>

          {/* 浅色 / 暗黑模式切换 */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? '切换到浅色模式' : '切换到暗黑模式'}
            title={isDark ? '切换到浅色模式' : '切换到暗黑模式'}
            className="p-2 rounded-full bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] text-[#1d1d1f] dark:text-white/80 transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? '切换到浅色模式' : '切换到暗黑模式'}
            className="p-2 rounded-full bg-black/[0.04] dark:bg-white/[0.06] text-[#1d1d1f] dark:text-white/80 transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            className="p-2 rounded-md hover:bg-black/[0.05] dark:hover:bg-white/[0.06] transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? '关闭菜单' : '打开菜单'}
          >
            {isMenuOpen ? (
              <X className="w-5 h-5 text-[#1d1d1f] dark:text-white/70" />
            ) : (
              <Menu className="w-5 h-5 text-[#1d1d1f] dark:text-white/70" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Menu */}
      <div
        className={`fixed inset-0 bg-white dark:bg-[#0a0a0a] z-40 md:hidden transition-transform duration-300 ease-in-out ${
          isMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="h-16 border-b border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
            <div className="bg-red-500 p-1.5 rounded-lg shadow-lg shadow-red-500/25">
              <Sparkles className="text-white w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-black text-[#1d1d1f] dark:text-white tracking-tight leading-none">
                RedCanvas
              </span>
              <span className="text-[8px] font-black text-[#86868b] dark:text-white/40 uppercase tracking-widest mt-0.5">
                花野猫的Plog排版工具
              </span>
            </div>
          </Link>
          <button
            className="p-2 rounded-md hover:bg-black/[0.05] dark:hover:bg-white/[0.06] transition-colors"
            onClick={() => setIsMenuOpen(false)}
            aria-label="关闭菜单"
          >
            <X className="w-5 h-5 text-[#1d1d1f] dark:text-white/70" />
          </button>
        </div>
        <div className="p-6 flex flex-col gap-6">
          {[
            { href: '/', label: '主页' },
            { href: '/store', label: '模板商店' },
            { href: '/blog', label: '博客' },
            { href: '/about', label: '关于' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-lg font-medium text-[#6e6e73] dark:text-white/60 hover:text-red-500 dark:hover:text-red-400 transition-colors py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Menu Overlay */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setIsMenuOpen(false)}
        />
      )}
    </>
  );
}
