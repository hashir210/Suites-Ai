"use client";

import React from "react";
import { motion } from "framer-motion";

interface PageContainerProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

export default function PageContainer({
  children,
  title,
  description,
  action,
}: PageContainerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="space-y-6 max-w-[1600px] mx-auto pb-10"
    >
      {(title || description || action) && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-slate-900/60 pb-5">
          <div className="space-y-1">
            {title && (
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:bg-gradient-to-r dark:from-teal-200 dark:to-white dark:bg-clip-text dark:text-transparent">
                {title}
              </h1>
            )}
            {description && (
              <p className="text-xs text-slate-500 font-medium">
                {description}
              </p>
            )}
          </div>
          {action && <div className="flex items-center gap-3 shrink-0">{action}</div>}
        </div>
      )}
      <div>{children}</div>
    </motion.div>
  );
}
