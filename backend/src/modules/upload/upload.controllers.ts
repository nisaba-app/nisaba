import { auth } from "@/lib/auth";
import { fromNodeHeaders } from "better-auth/node";
import type { Request, Response } from "express";
import { writeFile, mkdir, rm } from "node:fs/promises";
import sharp from "sharp";
import path from "node:path";

const VOLUME_PATH = "/workspace/backend/public";
const UPLOADS_PATH = "uploads";

function pathToUrl(userId: string) {
  return (
    "http://localhost:3001/" + path.join(UPLOADS_PATH, userId, "avatar.png")
  );
}

async function processAvatar(buffer: Buffer<ArrayBufferLike>, userId: string) {
  // Resize image to 200 × 200 and convert it to PNG
  const processedBuffer = await sharp(buffer)
    .resize(200, 200, { fit: "cover" })
    .png()
    .toBuffer();

  // Create directory
  const avatarDir = path.join(VOLUME_PATH, UPLOADS_PATH, userId);
  await mkdir(avatarDir, { recursive: true });

  // Save 'avatar.png' into directory
  const avatarPath = path.join(avatarDir, "avatar.png");
  await writeFile(avatarPath, processedBuffer);
  return avatarPath;
}

async function uploadAvatar(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  if (!req.file) return res.sendError({ code: "MISSING_FILE" });

  // Create avatar path and public URL
  const avatarPath = await processAvatar(req.file.buffer, req.session.user.id);
  const avatarUrl = pathToUrl(req.session.user.id);

  // Update user profile
  const { status } = await auth.api.updateUser({
    body: { image: avatarUrl },
    headers: fromNodeHeaders(req.headers),
  });

  // Delete file if database update was unsuccessful
  // TO DO: Delete empty directory?
  if (!status) {
    await rm(avatarPath, { force: true });
    return res.sendError();
  }

  // Send success response
  return res.sendSuccess({ data: { image: avatarUrl }, status: 201 });
}

async function deleteAvatar(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });

  // Build path to avatar file
  const avatarPath = path.join(
    VOLUME_PATH,
    UPLOADS_PATH,
    req.session.user.id,
    "avatar.png",
  );

  // Delete file
  // TO DO: Delete empty directory?
  await rm(avatarPath, { force: true });

  // Update user profile
  const { status } = await auth.api.updateUser({
    body: { image: "" },
    headers: fromNodeHeaders(req.headers),
  });
  if (!status) return res.sendError();

  // Send success response
  return res.sendSuccess({ data: { image: pathToUrl(req.session.user.id) } });
}

async function deleteAvatarByUserId(req: Request, res: Response) {
  const userId = req.params.userId as string;

  // Build path to avatar file
  const avatarPath = path.join(VOLUME_PATH, UPLOADS_PATH, userId, "avatar.png");

  // Delete file
  // TO DO: Delete empty directory?
  await rm(avatarPath, { force: true });

  // Update user profile
  const data = await auth.api.adminUpdateUser({
    body: { userId, data: { image: "" } },
    headers: fromNodeHeaders(req.headers),
  });
  if (!data) return res.sendError();

  // Send success response
  return res.sendSuccess({ data: { image: pathToUrl(userId) } });
}

export default {
  uploadAvatar,
  deleteAvatar,
  deleteAvatarByUserId,
};
