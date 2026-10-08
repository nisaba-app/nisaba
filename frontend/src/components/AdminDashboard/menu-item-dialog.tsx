import { DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

export default function DialogMenuItem({
  onSelect,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuItem> & { onSelect: () => void }) {
  return (
    <DialogTrigger
      nativeButton={false}
      render={
        <DropdownMenuItem onClick={onSelect} {...props}>
          {children}
        </DropdownMenuItem>
      }
    />
  );
}
