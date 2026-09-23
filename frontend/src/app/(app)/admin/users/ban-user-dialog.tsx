"use client";

import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldGroup } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type BanUserDialogProps = {
  userId: string;
  email: string;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setDialog: React.Dispatch<React.SetStateAction<"delete" | "ban" | null>>;
};

const expirations = [
  { label: "1 week", value: 60 * 60 * 24 * 7 },
  { label: "3 days", value: 60 * 60 * 24 * 3 },
  { label: "1 day", value: 60 * 60 * 24 },
];

export default function BanUserDialog({
  userId,
  email,
  setOpen,
  setDialog,
}: BanUserDialogProps) {
  const router = useRouter();

  async function handleBan(
    e: React.SubmitEvent<HTMLFormElement>,
    userId: string,
  ) {
    e.preventDefault();
    const { data, error } = await authClient.admin.banUser({
      userId,
      banReason: e.target.banReason.value,
      banExpiresIn: Number(e.target.banExpiresIn.value),
    });
    setOpen(false);
    setDialog(null);
    if (error)
      toast.add({
        type: "error",
        title: error.statusText,
        description: error.message,
      });
    else if (data) {
      router.refresh();
      toast.add({
        type: "success",
        title: "Banned user",
        description: `User ${email} has been banned for ${Number(Math.floor(e.target.banExpiresIn.value / 86400))} days`,
      });
    }
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Ban user</DialogTitle>
        <DialogDescription>
          User <span className="font-bold">{email}</span> will be banned for the
          selected expiration time
        </DialogDescription>
      </DialogHeader>
      <form id="form-ban" onSubmit={(e) => handleBan(e, userId)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="expiration">Ban expiration</FieldLabel>
            <Select
              form="form-ban"
              name="banExpiresIn"
              items={expirations}
              defaultValue={60 * 60 * 24 * 7}
            >
              <SelectTrigger id="expiration">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {expirations.map((exp) => (
                    <SelectItem key={exp.label} value={exp.value}>
                      {exp.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor="reason">Reason (optional)</FieldLabel>
            <Input id="reason" name="banReason" />
          </Field>
        </FieldGroup>
      </form>
      <DialogFooter>
        <DialogClose render={<Button type="button">Cancel</Button>} />
        <Button type="submit" form="form-ban">
          Ban user
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
