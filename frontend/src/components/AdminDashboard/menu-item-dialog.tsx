import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

export default function DialogMenuItem({
  onSelect,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuItem> & { onSelect: () => void }) {
  return (
    <DropdownMenuItem
      onSelect={onSelect}
      onClick={onSelect}
      {...props}
    >
      {children}
    </DropdownMenuItem>
  );
}
