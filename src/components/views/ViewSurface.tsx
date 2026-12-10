"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

export function ViewSurface({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
      className="relative min-h-0 flex-1 overflow-auto p-4"
    >
      {children}
    </motion.div>
  );
}
