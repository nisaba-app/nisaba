import * as React from "react";
import { createPortal } from "react-dom";
import { Check } from "lucide-react";
import { useClickOutside } from "@/lib/search/use-click-outside";

export interface ComboboxProps {
  options: string[];
  value: string[];
  onValueChange: (value: string[]) => void;
  placeholder?: string;
}

export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = "Select...",
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [filterText, setFilterText] = React.useState("");
  const [highlightedIndex, setHighlightedIndex] = React.useState(0);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const [dropdownPosition, setDropdownPosition] = React.useState({
    top: 0,
    left: 0,
    width: 0,
  });

  const filteredOptions = React.useMemo(() => {
    return options.filter((opt) =>
      opt.toLowerCase().includes(filterText.toLowerCase())
    );
  }, [options, filterText]);

  const handleClose = React.useCallback(() => setOpen(false), []);
  useClickOutside([containerRef, dropdownRef], handleClose);

  React.useEffect(() => {
    if (!open || !inputRef.current) return;
    const updatePosition = () => {
      const rect = inputRef.current!.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
      });
    };
    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, filterText]);

  const toggleOption = (opt: string) => {
    if (value.includes(opt)) {
      onValueChange(value.filter((v) => v !== opt));
    } else {
      onValueChange([...value, opt]);
    }
  };

  const removeChip = (opt: string) => {
    onValueChange(value.filter((v) => v !== opt));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!open) return;
    if (["ArrowDown", "ArrowUp", "Enter", "Escape"].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (e.key === "ArrowDown") {
      setHighlightedIndex((prev) =>
        Math.min(prev + 1, filteredOptions.length - 1)
      );
    } else if (e.key === "ArrowUp") {
      setHighlightedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter") {
      if (filteredOptions[highlightedIndex] !== undefined) {
        toggleOption(filteredOptions[highlightedIndex]);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const dropdownId = React.useId() + "-dropdown";

  return (
    <div
      ref={containerRef}
      className="relative w-full"
      onKeyDown={handleKeyDown}
    >
      <div
        className="flex flex-wrap items-center gap-1.5 rounded-sm border bg-background p-1 text-sm min-h-[2.25rem] cursor-text"
        onClick={() => {
          setOpen(true);
          setHighlightedIndex(0);
          inputRef.current?.focus();
        }}
        aria-expanded={open}
        aria-controls={dropdownId}
        aria-haspopup="listbox"
      >
        {value.map((v) => (
          <span
            key={v}
            className="inline-flex items-center gap-1 rounded-sm bg-muted px-2.5 py-1 text-sm font-medium h-full cursor-pointer hover:bg-destructive hover:text-destructive-foreground"
            onClick={(e) => {
              e.stopPropagation();
              removeChip(v);
            }}
            role="button"
            aria-label={`Remove ${v}`}
          >
            {v}
          </span>
        ))}
        <input
          ref={inputRef}
          type="text"
          value={filterText}
          onChange={(e) => {
            setFilterText(e.target.value);
            setOpen(true);
            setHighlightedIndex(0);
          }}
          onFocus={() => setOpen(true)}
          onBlur={(e) => {
            if (!containerRef.current?.contains(e.relatedTarget as Node)) {
              setOpen(false);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? placeholder : ""}
          className="flex-1 min-w-[4rem] bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          aria-autocomplete="list"
          aria-controls={dropdownId}
        />
      </div>
      {open &&
        createPortal(
          <div
            id={dropdownId}
            ref={dropdownRef}
            role="listbox"
            className="absolute z-50 mt-1 w-full rounded-sm border bg-popover shadow-md overflow-hidden"
            style={{
              position: "absolute",
              top: dropdownPosition.top,
              left: dropdownPosition.left,
              width: dropdownPosition.width,
            }}
          >
            <div className="max-h-48 overflow-y-auto p-1">
              {filteredOptions.length === 0 ? (
                <div className="px-2.5 py-1.5 text-sm text-muted-foreground">
                  No options found.
                </div>
              ) : (
                filteredOptions.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleOption(opt);
                    }}
                    role="option"
                    aria-selected={value.includes(opt)}
                    className={`w-full text-left px-2.5 py-1.5 text-sm rounded-sm hover:bg-accent hover:text-accent-foreground flex items-center justify-between gap-2 ${
                      value.includes(opt) ? "bg-accent text-accent-foreground" : ""
                    } ${
                      idx === highlightedIndex ? "bg-accent/60 text-accent-foreground" : ""
                    }`}
                  >
                    <span>{opt}</span>
                    {value.includes(opt) && <Check className="size-4 shrink-0" />}
                  </button>
                ))
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
