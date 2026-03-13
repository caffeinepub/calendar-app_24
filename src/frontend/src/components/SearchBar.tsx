import { Input } from "@/components/ui/input";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";

interface SearchBarProps {
  query: string;
  onChange: (q: string) => void;
  onClear: () => void;
  resultCount: number;
  isOpen: boolean;
}

export default function SearchBar({
  query,
  onChange,
  onClear,
  resultCount,
  isOpen,
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden border-b border-border bg-card"
        >
          <div className="px-4 py-2.5 flex flex-col gap-1">
            <div className="relative">
              <Input
                ref={inputRef}
                placeholder="Search events…"
                value={query}
                onChange={(e) => onChange(e.target.value)}
                className="h-9 text-sm pr-8"
                data-ocid="search.search_input"
              />
              {query && (
                <button
                  type="button"
                  onClick={onClear}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
                  aria-label="Clear search"
                  data-ocid="search.close_button"
                >
                  <X className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              )}
            </div>
            {query && (
              <p className="text-[11px] text-muted-foreground">
                {resultCount === 0
                  ? "No events found"
                  : `${resultCount} event${resultCount !== 1 ? "s" : ""} found`}
              </p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
