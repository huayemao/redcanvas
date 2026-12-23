'use client';

import React from 'react';
import { StudioTab, useStudioStore } from '../../store/useStudioStore';
import { Component, Palette, Layers } from 'lucide-react';

/**
 * shadcn/ui 风格分段 Tabs 切换栏（已移除废弃的「文案」Tab）
 */
export const SidebarHeader: React.FC = () => {
  const { activeTab, setActiveTab } = useStudioStore();

  const tabs: {
    id: StudioTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'templates', label: '控件', icon: Component },
    { id: 'canvas', label: '配色', icon: Palette },
    { id: 'elements', label: '元素', icon: Layers },
  ];

  return (
    <div
      role="tablist"
      className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/[0.08]"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
              isActive
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm ring-1 ring-zinc-200/80 dark:ring-white/10'
                : 'text-zinc-500 dark:text-white/50 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};
