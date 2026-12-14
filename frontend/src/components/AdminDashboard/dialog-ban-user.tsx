"use client";

import { Button } from "@/components/ui/button";
import {
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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

const expirations = [
  { label: "1 day", value: 60 * 60 * 24 },
  { label: "3 days", value: 60 * 60 * 24 * 3 },
  { label: "1 week", value: 60 * 60 * 24 * 7 },
  { label: "30 days", value: 60 * 60 * 24 * 30 },
  { label: "Permanent", value: 0 },
];

function formatBanTime(seconds: number) {
  if (!seconds || seconds < 1) return "permanently";
  if (seconds == 60 * 60 * 24) return "for 1 day";
  return `for ${Number(Math.floor(seconds / 86400))} days`;
}

type BanUserDialogProps = Pick<User, "id" | "email"> & {
  closeDialog: () => void;
};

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
    const form = e.currentTarget;
    const formData = new FormData(form);
    const banReason = String(formData.get("banReason") ?? "");
    const banExpiresIn = Number(formData.get("banExpiresIn") ?? 0);
    const { data, error } = await authClient.admin.banUser({
      userId,
      banReason,
      banExpiresIn,
    });
    if (error)
      toast.add({
        type: "error",
        title: error.statusText,
        description: error.message,
      });
    else if (data) {
      closeDialog();
      toast.add({
        type: "success",
        title: "Banned user",
        description: `User ${email} has been banned ${formatBanTime(banExpiresIn)}`,
      });
    }
  }

  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Ban user</AlertDialogTitle>
        <AlertDialogDescription>
          User <span className="font-bold">{email}</span> will be banned for the
          selected expiration time
        </AlertDialogDescription>
      </AlertDialogHeader>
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
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <Button type="submit" form="form-ban">
          Ban user
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}
