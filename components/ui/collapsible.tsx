'use client';

import * as React from 'react';
import * as CollapsiblePrimitive from '@radix-ui/react-collapsible';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const Collapsible = CollapsiblePrimitive.Root;
const CollapsibleTrigger = CollapsiblePrimitive.CollapsibleTrigger;
const CollapsibleContent = CollapsiblePrimitive.CollapsibleContent;

/**
 * 统一的折叠属性区块（shadcn/ui Collapsible 封装），
 * 用于收纳次要/高级属性，让编辑器界面保持简洁有序。
 */
interface CollapsibleSectionProps {
  title: string;
  hint?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  hint,
  defaultOpen = false,
  children,
  className,
}) => {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className={cn(
        'rounded-xl border border-zinc-200/80 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-900/40 overflow-hidden',
        className
      )}
    >
      <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer">
        <div className="min-w-0 flex items-center gap-2">
          <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 truncate">
            {title}
          </span>
          {hint && (
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 truncate">
              {hint}
            </span>
          )}
        </div>
        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform duration-200',
            open && 'rotate-180'
          )}
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="px-3 pb-3 pt-1 space-y-2.5 border-t border-zinc-200/60 dark:border-zinc-800/80">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
};

export { Collapsible, CollapsibleTrigger, CollapsibleContent, CollapsibleSection };
