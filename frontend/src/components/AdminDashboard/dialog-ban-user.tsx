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
import { User } from "@/types";

type BanUserDialogProps = Pick<User, "id" | "email"> & {
  closeDialog: (opts?: { refresh?: boolean }) => void;
};

const expirations = [
  { label: "1 day", value: 60 * 60 * 24 },
  { label: "3 days", value: 60 * 60 * 24 * 3 },
  { label: "1 week", value: 60 * 60 * 24 * 7 },
  { label: "30 days", value: 60 * 60 * 24 * 30 },
  { label: "Permanent", value: 0 },
];

function formatBanTime(seconds: number) {
  console.log("seconds", seconds);
  if (!seconds || seconds < 1) return "permanently";
  if (seconds == 60 * 60 * 24) return "for 1 day";
  return `for ${Number(Math.floor(seconds / 86400))} days`;
}

export default function BanUserDialog({
  id: userId,
  email,
  closeDialog,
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
    closeDialog();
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
        description: `User ${email} has been banned ${formatBanTime(e.target.banExpiresIn.value)}`,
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
              defaultValue={60 * 60 * 24}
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
