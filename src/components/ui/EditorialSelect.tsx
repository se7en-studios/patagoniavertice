"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { LUX_EASE } from "@/lib/animation-config";

export interface EditorialSelectOption {
  value: string;
  label: string;
}

interface EditorialSelectProps {
  id: string;
  label: string;
  value: string;
  options: EditorialSelectOption[];
  onChange: (value: string) => void;
  icon?: React.ReactNode;
}

/**
 * Selector editorial accesible en marfil cálido que reemplaza los <select> nativos
 * para asegurar consistencia tipográfica y visual en macOS, Windows, iOS y Android.
 */
export function EditorialSelect({
  id,
  label,
  value,
  options,
  onChange,
  icon,
}: EditorialSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const current = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const idx = options.findIndex((o) => o.value === value);
        const delta = event.key === "ArrowDown" ? 1 : -1;
        const next = options[(idx + delta + options.length) % options.length];
        if (next) onChange(next.value);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, options, value, onChange]);

  return (
    <div ref={rootRef} className="relative">
      <span
        id={`${id}-label`}
        className="flex items-center gap-1.5 font-body text-[9.5px] font-medium uppercase tracking-[0.22em] text-[#9A783C] mb-1"
      >
        {icon}
        <span>{label}</span>
      </span>

      <button
        id={id}
        type="button"
        role="combobox"
        aria-labelledby={`${id}-label`}
        aria-controls={listboxId}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-2 text-left font-body text-sm text-[#161513] font-medium focus:outline-none group"
      >
        <span className="truncate">{current?.label}</span>
        <ChevronDown
          className={`w-4 h-4 text-[#7B756B] group-hover:text-[#9A783C] transition-transform duration-300 shrink-0 ${
            open ? "rotate-180 text-[#9A783C]" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listboxId}
            role="listbox"
            aria-labelledby={`${id}-label`}
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.25, ease: LUX_EASE }}
            className="absolute left-0 right-0 sm:min-w-[230px] bottom-[calc(100%+14px)] z-50 rounded-2xl bg-[#FCFBF8] border border-[#161513]/[0.12] p-1.5 shadow-[0_24px_56px_-18px_rgba(22,21,19,0.24)] backdrop-blur-xl"
          >
            {options.map((option) => {
              const selected = option.value === value;
              return (
                <li key={option.value} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl font-body text-xs sm:text-[13px] transition-colors ${
                      selected
                        ? "bg-[#EFEAE0] text-[#161513] font-medium"
                        : "text-[#4E4A43] hover:bg-[#F7F4EE] hover:text-[#161513]"
                    }`}
                  >
                    <span className="truncate">{option.label}</span>
                    {selected && (
                      <Check className="w-3.5 h-3.5 text-[#9A783C] shrink-0" />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export default EditorialSelect;
