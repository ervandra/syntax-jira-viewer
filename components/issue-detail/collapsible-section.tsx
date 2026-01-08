"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CollapsibleSectionProps {
  title: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

export function CollapsibleSection({
  title,
  children,
  defaultOpen = true,
  className,
}: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={cn("space-y-4", className)}>
      <div 
        className="flex items-center gap-2 cursor-pointer group select-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className={cn(
            "p-1 rounded-sm transition-colors group-hover:bg-slate-100 dark:group-hover:bg-slate-800",
             isOpen ? "text-slate-900 dark:text-slate-100" : "text-slate-500 dark:text-slate-400"
        )}>
            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </div>
        <div className="font-semibold text-lg flex-1">{title}</div>
      </div>
      
      {isOpen && (
        <div className="animate-in slide-in-from-top-2 duration-200">
            {children}
        </div>
      )}
    </div>
  );
}
