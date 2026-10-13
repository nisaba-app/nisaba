import { auth } from "@/lib/auth";
import { fromNodeHeaders } from "better-auth/node";
import type { Request, Response } from "express";
import { writeFile, mkdir, rm, rmdir } from "node:fs/promises";
import sharp from "sharp";
import path from "node:path";
import { userRepository } from "../users/users.repository";
import type { User } from "better-auth";

const VOLUME_PATH = "/workspace/backend/public";
const UPLOADS_PATH = "uploads";

async function removeEmptyDirectory(userId: string) {
  try {
    await rmdir(path.join(VOLUME_PATH, UPLOADS_PATH, userId));
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code !== "ENOTEMPTY" && code !== "EEXIST" && code !== "ENOENT")
      throw err;
  }
}

function getFileNameFromURL(url: string) {
  const avatarURL = new URL(url);
  return path.basename(avatarURL.pathname);
}

async function removeAvatarFile(userId: string, avatarURL: User["image"]) {
  if (!avatarURL) return;
  const fileName = getFileNameFromURL(avatarURL);
  const avatarPath = path.join(VOLUME_PATH, UPLOADS_PATH, userId, fileName);
  await rm(avatarPath, { force: true });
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
  const avatarDir = path.join(VOLUME_PATH, UPLOADS_PATH, userId);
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

  // Create avatar path and public URL
  //const timeStamp = Date.now();
  const fileName = `avatar-${Date.now()}.png`;
  await processAvatar(req.file.buffer, user.id, fileName);

  const avatarUrl =
    "http://localhost:3001/" + path.join(UPLOADS_PATH, user.id, fileName);

  // Update user profile
  const { status } = await auth.api.updateUser({
    body: { image: avatarUrl },
    headers: fromNodeHeaders(req.headers),
  });

  // Delete file if database update was unsuccessful
  if (!status) {
    await removeAvatarFile(user.id, avatarUrl);
    return res.sendError();
  }

  // Send success response
  return res.sendSuccess({ data: { image: avatarUrl }, status: 201 });
}

async function deleteAvatar(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  if (!req.session.user.image) return res.sendError({ code: "BAD_REQUEST" });

  const user = req.session.user;

  // Get original avatar URL
  const originalImageURL = user.image;

  // Delete avatar file
  await removeAvatarFile(user.id, user.image);

  // Delete directory if it's empty
  await removeEmptyDirectory(user.id);

  // Update user profile
  const { status } = await auth.api.updateUser({
    body: { image: "" },
    headers: fromNodeHeaders(req.headers),
  });
  if (!status) return res.sendError();

  // Send success response
  return res.sendSuccess({ data: { image: originalImageURL } });
}

async function deleteAvatarByUserId(req: Request, res: Response) {
  const userId = req.params.userId as string;

  const user = await userRepository.getById(userId);

  // Get original avatar URL
  const originalImageURL = user?.image;

  // Delete avatar file
  await removeAvatarFile(userId, originalImageURL);

  // Delete directory if it's empty
  await removeEmptyDirectory(userId);

  // Update user profile
  const data = await auth.api.adminUpdateUser({
    body: { userId, data: { image: "" } },
    headers: fromNodeHeaders(req.headers),
  });
  if (!data) return res.sendError();

  // Send success response
  return res.sendSuccess({ data: { image: originalImageURL } });
}

export default {
  uploadAvatar,
  deleteAvatar,
  deleteAvatarByUserId,
};
