"use client";

import { Button } from "@/components/ui/button";
import { deleteAvatar, uploadAvatar } from "@/lib/fetch";
import { User } from "@/types";
import { Ban, ImagePlus, Trash, Upload } from "lucide-react";
import { useId, useState } from "react";
import { FileRejection, useDropzone } from "react-dropzone";
import { Spinner } from "../ui/spinner";
import { authClient } from "@/lib/auth-client";
import { toast } from "../ui/toast";
import { cn } from "cn";
import { AVATAR_ACCEPT, MAX_AVATAR_FILE_SIZE } from "@ft/shared/config";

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
  const helpId = useId();
  const { refetch: refetchSession } = authClient.useSession();
  const [image, setImage] = useState<User["image"]>(user.image);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({
      accept: AVATAR_ACCEPT,
      maxSize: MAX_AVATAR_FILE_SIZE,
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
            aria-label="Remove avatar"
            disabled={!image}
          >
            <Trash />
          </Button>
        )}
        <div
          {...getRootProps({
            className: cn(
              "size-40 relative overflow-clip rounded-sm",
              "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring",
              "focus-visible:ring-offset-2 focus-visible:ring-offset-card",
            ),
            role: "button",
            tabIndex: 0,
            "aria-label": `Change avatar for ${user.name}`,
            "aria-describedby": helpId,
            "aria-disabled": isLoading,
          })}
        >
          <input {...getInputProps()} name="avatar" />

          {image ? (
            <img
              src={image}
              alt={`${user.name}'s avatar`}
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
      <p id={helpId} className="mt-2 text-xs text-muted-foreground">
        Drop an image here, or click to browse.
      </p>
      {error && (
        <p className="mt-2 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
