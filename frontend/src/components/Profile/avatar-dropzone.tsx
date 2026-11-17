"use client";

import { Button } from "@/components/ui/button";
import { deleteAvatar, uploadAvatar } from "@/lib/fetch";
import { User } from "@/types";
import { Ban, ImagePlus, Trash, Trash2, Upload, X } from "lucide-react";
import { useState } from "react";
import { FileRejection, useDropzone } from "react-dropzone";
import { Spinner } from "../ui/spinner";
import { authClient } from "@/lib/auth-client";
import { toast } from "../ui/toast";
import { cn } from "cn";

const ONE_MB = 1024 * 1024;
const MAX_AVATAR_SIZE = 2 * ONE_MB;

function IconWrapper({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "absolute p-8 inset-0 flex items-center justify-center",
        "bg-muted text-muted-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default function AvatarDropzone({ user }: { user: User }) {
  const { refetch: refetchSession } = authClient.useSession();
  const [image, setImage] = useState<User["image"]>(user.image);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({
      accept: { "image/*": [] },
      maxFiles: 1,
      multiple: false,
      onDropAccepted: handleFileUpload,
      onDropRejected: handleRejectedFiles,
      disabled: isLoading,
    });

  function handleRejectedFiles(fileRejections: FileRejection[]) {
    setError(fileRejections[0].errors[0].message);
  }

  async function handleFileUpload(acceptedFiles: File[]) {
    if (acceptedFiles.length != 1) return;
    if (acceptedFiles[0].size > MAX_AVATAR_SIZE) {
      setError("File too large");
      return;
    }
    setError(null);
    setIsLoading(true);
    setImage(null);
    const formData = new FormData();
    formData.append("avatar", acceptedFiles[0]);
    const { data, error } = await uploadAvatar(formData);
    if (error) setError(error.message);
    else if (data) {
      setImage(data.image);
      refetchSession();
      toast.add({
        type: "success",
        title: "Saved",
        description: "Your profile picture has been uploaded successfully",
      });
    }
    setIsLoading(false);
  }

  async function handleDelete() {
    setError(null);
    const { data, error } = await deleteAvatar(user.id);
    if (data) {
      setImage(null);
      refetchSession();
      toast.add({
        type: "success",
        title: "Saved",
        description: "Your profile picture has been deleted successfully",
      });
    } else if (error) setError(error.message);
  }

  return (
    <div className="flex flex-col items-end">
      <div className="flex gap-2">
        {image && (
          <Button
            type="button"
            onClick={handleDelete}
            className="rounded-full"
            variant="destructive"
            size="icon"
            disabled={!image}
          >
            <Trash />
          </Button>
        )}
        <div className="size-40 relative overflow-clip rounded-sm">
          <div className="size-40" {...getRootProps()}>
            <input {...getInputProps()} name="avatar" />

            {image ? (
              <img
                src={image}
                alt={user.name}
                className="size-full object-fill"
              />
            ) : (
              <IconWrapper>
                <ImagePlus size="100%" />
              </IconWrapper>
            )}

            {isDragActive && !isDragReject && (
              <IconWrapper className="bg-muted/50 border-2 border-dashed border-foreground backdrop-blur-sm">
                <Upload size="100%" />
              </IconWrapper>
            )}

            {isDragReject && (
              <IconWrapper className="bg-muted/50 text-destructive backdrop-blur-sm">
                <Ban size="100%" />
              </IconWrapper>
            )}

            {isLoading && (
              <IconWrapper>
                <Spinner className="size-full" />
              </IconWrapper>
            )}
          </div>
        </div>
      </div>
      {error && <p className="text-destructive">{error}</p>}
    </div>
  );
}
