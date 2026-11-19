import { auth } from "@/lib/auth";
import { fromNodeHeaders } from "better-auth/node";
import type { Request, Response } from "express";
import { writeFile, mkdir, rm, rmdir } from "node:fs/promises";
import sharp from "sharp";
import path from "node:path";
import { userRepository } from "../users/users.repository";
import type { User } from "better-auth";
import {
  AVATAR_URL_PATH,
  buildAvatarPath,
  getAvatarFileName,
} from "./avatar-path";

const VOLUME_PATH = "/srv/public";

async function removeEmptyDirectory(userId: string) {
  try {
    await rmdir(path.join(VOLUME_PATH, AVATAR_URL_PATH, userId));
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code !== "ENOTEMPTY" && code !== "EEXIST" && code !== "ENOENT")
      throw err;
  }
}

// Remove avatar file by its stored path or URL
async function removeAvatarFile(userId: string, avatarURL: User["image"]) {
  if (!avatarURL) return;
  try {
    const fileName = getAvatarFileName(avatarURL);
    const avatarPath = path.join(
      VOLUME_PATH,
      AVATAR_URL_PATH,
      userId,
      fileName,
    );
    await rm(avatarPath, { force: true });
  } catch (err) {
    console.error("Could not remove file from " + avatarURL);
    return;
  }
}

async function processAvatar(
  buffer: Buffer<ArrayBufferLike>,
  userId: string,
  fileName: string,
) {
  // Resize image to 200 × 200 and convert it to PNG
  const processedBuffer = await sharp(buffer)
    .resize(200, 200, { fit: "cover" })
    .png()
    .toBuffer();

  // Create directory
  const avatarDir = path.join(VOLUME_PATH, AVATAR_URL_PATH, userId);
  await mkdir(avatarDir, { recursive: true });

  // Save 'avatar-(...).png' into directory
  const avatarPath = path.join(avatarDir, fileName);
  await writeFile(avatarPath, processedBuffer);
}

async function uploadAvatar(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  if (!req.file) return res.sendError({ code: "MISSING_FILE" });

  const user = req.session.user;

  // Remove possibly existing previous avatar
  await removeAvatarFile(user.id, user.image);

  // Store a same-origin path: NGINX serves `/images` from the public volume,
  // so no host or port is baked into the database.
  const fileName = `avatar-${Date.now()}.png`;
  await processAvatar(req.file.buffer, user.id, fileName);

  const avatarPath = buildAvatarPath(user.id, fileName);

  // Update user profile
  const { status } = await auth.api.updateUser({
    body: { image: avatarPath },
    headers: fromNodeHeaders(req.headers),
  });

  // Delete file if database update was unsuccessful
  if (!status) {
    await removeAvatarFile(user.id, avatarPath);
    return res.sendError();
  }

  // Send success response
  return res.sendSuccess({ data: { image: avatarPath }, status: 201 });
}

async function deleteAvatar(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  const userId = req.params.userId as string;
  const user = await userRepository.getById(userId);

  // Get original avatar path or URL
  const originalImageURL = user?.image;

  // Delete avatar file
  await removeAvatarFile(userId, originalImageURL);

  // Delete directory if it's empty
  await removeEmptyDirectory(userId);

  if (req.session.user.id == userId) {
    // Update user profile (user's own avatar)
    const { status } = await auth.api.updateUser({
      body: { image: "" },
      headers: fromNodeHeaders(req.headers),
    });
    if (!status) return res.sendError();
  } else {
    // Update user profile (admin)
    const data = await auth.api.adminUpdateUser({
      body: { userId, data: { image: "" } },
      headers: fromNodeHeaders(req.headers),
    });
    if (!data) return res.sendError();
  }

  // Send success response
  return res.sendSuccess({ data: { image: originalImageURL } });
}

export default {
  uploadAvatar,
  deleteAvatar,
};
