"use client";
import React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export const FloatingNav = ({ navItems, className }) => {
  return (
    // AnimatePresence dan state visibility dihapus agar navbar selalu tampil
    <motion.div
      initial={{ opacity: 0, y: -20 }} // Sedikit animasi muncul saat halaman load
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "flex max-w-fit fixed top-10 inset-x-0 mx-auto z-[5000] items-center justify-center",
        className
      )}>
      <div className="flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/80 px-2 py-1.5 shadow-lg shadow-black/10 backdrop-blur-md dark:border-white/10 dark:bg-black/50">

        {/* Nav items container */}
        <div className="flex items-center gap-1">
          {navItems.map((navItem, idx) => (
            <a
              key={`link-${idx}`}
              href={navItem.link}
              // Tambahkan class "group" di sini agar hover effect bisa memicu child element
              className={cn(
                "group relative flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white"
              )}>
              <span className="block sm:hidden">{navItem.icon}</span>

              {/* Modifikasi Underline di bawah text */}
              <span className={cn(
                "hidden sm:block transition-all duration-200 underline-offset-4 decoration-2",
                "group-hover:underline", // Underline muncul saat di-hover
                navItem.underlineColor || "decoration-neutral-900 dark:decoration-white" // Warna kustom dari props, dengan fallback default
              )}>
                {navItem.name}
              </span>
            </a>
          ))}
        </div>

        {/* Divider */}
        <div className="h-5 w-px bg-neutral-200 dark:bg-white/10" />

        {/* CTA Button */}
        <button className="relative rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-neutral-800 hover:shadow-lg hover:shadow-neutral-900/20 dark:bg-white dark:text-black dark:hover:bg-neutral-100 dark:hover:shadow-white/20">
          <span>Login</span>
        </button>
      </div>
    </motion.div>
  );
};