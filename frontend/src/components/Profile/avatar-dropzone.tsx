"use client";

import { Button } from "@/components/ui/button";
import { deleteAvatar, uploadAvatar } from "@/lib/fetch";
import { User } from "@/types";
import { Ban, ImagePlus, Upload, X } from "lucide-react";
import { useState } from "react";
import { FileRejection, useDropzone } from "react-dropzone";
import { Spinner } from "../ui/spinner";
import { authClient } from "@/lib/auth-client";
import { toast } from "../ui/toast";

const ONE_MB = 1024 * 1024;
const MAX_AVATAR_SIZE = 2 * ONE_MB;

function AvatarPreview({ user, image }: { user: User; image: User["image"] }) {
  if (image)
    return <img src={image} alt={user.name} className="rounded-full size-48" />;
  return (
    <div className="rounded-full size-full flex items-center justify-center bg-muted text-[100px] text-muted-foreground">
      <ImagePlus size="100px" />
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
    <div className="w-full">
      <div className="size-48 relative">
        <div className="size-48 rounded-full" {...getRootProps()}>
          <AvatarPreview image={image} user={user} />
          <input {...getInputProps()} name="avatar" />
          {isDragActive && !isDragReject && (
            <div className="absolute inset-0 bg-white/50 border-2 border-dashed border-foreground rounded-full flex items-center justify-center text-8xl backdrop-blur-sm">
              <Upload size="1lh" />
            </div>
          )}
          {isLoading && (
            <div className="absolute inset-0 bg-pink-700/50 rounded-full flex items-center justify-center">
              <Spinner className="size-[1lh]" />
            </div>
          )}
          {isDragReject && (
            <div className="absolute inset-0 bg-white/50 text-destructive rounded-full flex items-center justify-center">
              <Ban size="100px" />
            </div>
          )}
        </div>
        {image && (
          <Button
            type="button"
            onClick={handleDelete}
            className="absolute top-0 right-0 rounded-full"
            variant="destructive"
            size="icon"
          >
            <X />
          </Button>
        )}
      </div>
      {error && <p className="text-destructive">{error}</p>}
    </div>
  );
}
