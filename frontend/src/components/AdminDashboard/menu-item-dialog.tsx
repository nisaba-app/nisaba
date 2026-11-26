import { AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

export default function DialogMenuItem({
  onSelect,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuItem> & { onSelect: () => void }) {
  return (
    <AlertDialogTrigger
      nativeButton={false}
      render={
        <DropdownMenuItem onClick={onSelect} {...props}>
          {children}
        </DropdownMenuItem>
      }
    />
  );
}
