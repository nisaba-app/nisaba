"use client";

import * as React from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import { cn } from "cn";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ChevronDownIcon, XIcon, CheckIcon, Trash2Icon } from "lucide-react";

const ComboboxRoot = ComboboxPrimitive.Root;

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />;
}

function ComboboxTrigger({
  className,
  children,
  ...props
}: ComboboxPrimitive.Trigger.Props) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    >
      {children}
      <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
    </ComboboxPrimitive.Trigger>
  );
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      className={cn(className)}
      {...props}
    >
      <XIcon className="pointer-events-none" />
    </ComboboxPrimitive.Clear>
  );
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  ...props
}: ComboboxPrimitive.Input.Props & {
  showTrigger?: boolean;
  showClear?: boolean;
}) {
  return (
    <InputGroup className={cn("w-auto", className)}>
      <ComboboxPrimitive.Input
        render={<InputGroupInput disabled={disabled} />}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            render={<ComboboxTrigger />}
            data-slot="input-group-button"
            className="group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent"
            disabled={disabled}
          />
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  );
}

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
  >) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50"
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          data-chips={!!anchor}
          className={cn(
            "group/combobox-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width)+(--spacing(7)))] origin-(--transform-origin) overflow-hidden rounded-md bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[chips=true]:min-w-(--anchor-width) data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:border-input/30 *:data-[slot=input-group]:bg-control *:data-[slot=input-group]:shadow-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className,
          )}
          {...props}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={cn(
        "no-scrollbar max-h-[min(calc(--spacing(72)-(--spacing(9))),calc(var(--available-height)-(--spacing(9))))] scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxItem({
  className,
  children,
  ...props
}: ComboboxPrimitive.Item.Props) {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={cn(
        "relative flex w-full cursor-default items-start gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute top-2 right-2 flex size-4 items-center justify-center" />
        }
      >
        <CheckIcon className="pointer-events-none" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  );
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return (
    <ComboboxPrimitive.Group
      data-slot="combobox-group"
      className={cn(className)}
      {...props}
    />
  );
}

function ComboboxLabel({
  className,
  ...props
}: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return (
    <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />
  );
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        "hidden w-full justify-center py-2 text-center text-sm text-muted-foreground group-data-empty/combobox-content:flex",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxSeparator({
  className,
  ...props
}: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

function ComboboxChips({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips> &
  ComboboxPrimitive.Chips.Props) {
  return (
    <ComboboxPrimitive.Chips
      data-slot="combobox-chips"
      className={cn(
        "flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-input bg-transparent bg-clip-padding px-2.5 py-1.5 text-sm shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 has-data-[slot=combobox-chip]:px-1.5 dark:bg-control dark:has-aria-invalid:border-destructive/50 dark:has-aria-invalid:ring-destructive/40",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxChip({
  className,
  children,
  showRemove = false,
  removeLabel,
  onClick,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  showRemove?: boolean;
  removeLabel?: string;
}) {
  const content = (
    <>
      {children}
      {showRemove ? (
        <span
          aria-hidden="true"
          data-slot="combobox-chip-remove"
          className="-mr-0.5 ml-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-[calc(var(--radius)-5px)] text-muted-foreground transition-colors group-hover/combobox-chip:text-destructive-foreground"
        >
          <Trash2Icon className="pointer-events-none size-3.5" />
        </span>
      ) : null}
    </>
  );

  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      className={cn(
        "group/combobox-chip flex min-h-7 max-w-full min-w-0 items-center gap-1.5 rounded-sm bg-muted px-2 py-1 text-xs font-medium whitespace-nowrap text-foreground transition-colors has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50",
        showRemove
          ? "cursor-pointer pr-1.5 hover:bg-destructive hover:text-destructive-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          : "cursor-pointer hover:bg-destructive hover:text-destructive-foreground",
        className,
      )}
      onClick={onClick}
      {...props}
    >
      {showRemove ? (
        <ComboboxPrimitive.ChipRemove
          aria-label={removeLabel ?? "Remove"}
          className="inline-flex w-full min-w-0 items-center gap-1.5 text-left outline-none"
        >
          {content}
        </ComboboxPrimitive.ChipRemove>
      ) : (
        content
      )}
    </ComboboxPrimitive.Chip>
  );
}

function ComboboxChipsInput({
  className,
  ...props
}: ComboboxPrimitive.Input.Props) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      className={cn(
        "min-w-0 flex-1 basis-24 text-ellipsis outline-none",
        className,
      )}
      {...props}
    />
  );
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null);
}

export interface ComboboxOption {
  value: string;
  label: string;
  /** Secondary context shown alongside the label (e.g. a topic's parent). */
  parentLabel?: string;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value: string[];
  onValueChange: (value: string[]) => void;
  selectedLabels?: ComboboxOption[];
  placeholder?: string;
  onInputChange?: (value: string) => void;
  id?: string;
  className?: string;
  showRemove?: boolean;
}

export function Combobox({
  options,
  value,
  onValueChange,
  selectedLabels,
  placeholder = "Select...",
  onInputChange,
  id,
  className,
  showRemove = false,
}: ComboboxProps) {
  const anchorRef = useComboboxAnchor();

  const selectedOptions = React.useMemo(
    () =>
      value.map(
        (v) =>
          selectedLabels?.find((option) => option.value === v) ??
          options.find((option) => option.value === v) ?? {
            value: v,
            label: v,
          },
      ),
    [options, selectedLabels, value],
  );

  const handleValueChange = (next: ComboboxOption[]) => {
    onValueChange(next.map((option) => option.value));
  };

  return (
    <ComboboxRoot
      multiple
      value={selectedOptions}
      onValueChange={handleValueChange}
      itemToStringLabel={(option) =>
        option.parentLabel
          ? `${option.label} (${option.parentLabel})`
          : option.label
      }
      itemToStringValue={(option) => option.value}
      isItemEqualToValue={(a, b) => a.value === b.value}
      onInputValueChange={(inputValue) => onInputChange?.(inputValue)}
    >
      <div ref={anchorRef} className={className}>
        <ComboboxChips>
          {showRemove
            ? selectedOptions.map((option) => (
                <ComboboxChip
                  key={option.value}
                  showRemove
                  removeLabel={`Remove ${option.label}`}
                  title={
                    option.parentLabel
                      ? `${option.label} (${option.parentLabel})`
                      : option.label
                  }
                >
                  <span className="min-w-0 flex-1 truncate">
                    {option.label}
                  </span>
                  {option.parentLabel ? (
                    <span className="min-w-0 max-w-[10rem] shrink truncate text-[10px] opacity-70 transition-opacity group-hover/combobox-chip:opacity-100">
                      {option.parentLabel}
                    </span>
                  ) : null}
                </ComboboxChip>
              ))
            : selectedOptions.map((option) => (
                <ComboboxChip
                  key={option.value}
                  title={
                    option.parentLabel
                      ? `${option.label} (${option.parentLabel})`
                      : option.label
                  }
                  onClick={() =>
                    onValueChange(value.filter((val) => val !== option.value))
                  }
                >
                  <span className="min-w-0 flex-1 truncate">
                    {option.label}
                  </span>
                  {option.parentLabel ? (
                    <span className="min-w-0 max-w-[10rem] shrink truncate text-[10px] opacity-70 transition-opacity group-hover/combobox-chip:opacity-100">
                      {option.parentLabel}
                    </span>
                  ) : null}
                </ComboboxChip>
              ))}
          <ComboboxChipsInput id={id} placeholder={placeholder} />
        </ComboboxChips>
      </div>
      <ComboboxContent anchor={anchorRef}>
        <ComboboxList>
          {options.map((option) => (
            <ComboboxItem
              key={`${option.value}:${option.label}`}
              value={option}
              title={
                option.parentLabel
                  ? `${option.label} (${option.parentLabel})`
                  : option.label
              }
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate">{option.label}</span>
                {option.parentLabel ? (
                  <span className="truncate text-xs text-muted-foreground">
                    {option.parentLabel}
                  </span>
                ) : null}
              </span>
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </ComboboxRoot>
  );
}

export {
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
};
