"use client";

import { Button } from "@/components/ui/button";
import { deleteAvatar, uploadAvatar } from "@/lib/fetch";
import { User } from "@/types";
import { useState } from "react";

export default function AvatarForm({ user }: { user: User }) {
  const [image, setImage] = useState<string | null | undefined>(user.image);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileUpload(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const { data, error } = await uploadAvatar(formData);
    if (data) {
      setImage(data.image);
      setIsEditing(false);
    } else if (error) setError(error.message);
    e.target.reset();
  }

  async function handleDelete() {
    const { data, error } = await deleteAvatar();
    if (data) {
      setImage(null);
      setIsEditing(false);
    } else if (error) setError(error.message);
  }

  return (
    <div className="w-full">
      <div className="rounded-full w-[200] h-[200] relative">
        {image ? (
          <img
            src={image}
            alt={user.name}
            className="rounded-full w-[200] h-[200]"
          />
        ) : (
          <div className="rounded-full size-full flex items-center justify-center bg-muted text-[100px] text-muted-foreground">
            <span className="text-foreground">
              {user.fullName[0].toUpperCase()}
            </span>
          </div>
        )}
        {!isEditing && (
          <Button
            onClick={() => setIsEditing(!isEditing)}
            className="absolute bottom-0 left-0"
          >
            {image ? "Edit" : "Upload new"}
          </Button>
        )}
      </div>
      {image && <Button onClick={handleDelete}>Delete</Button>}
      {isEditing && (
        <form
          id="avatar-form"
          encType="multipart/form-data"
          onSubmit={(e) => handleFileUpload(e)}
        >
          <p>
            <input type="file" name="avatar" />
          </p>
          <p>
            <Button type="submit" form="avatar-form">
              Upload avatar
            </Button>
          </p>
        </form>
      )}
      {error && <p className="text-destructive">{error}</p>}
    </div>
  );
}
