import type { Request, Response } from "express";
import type { CachedImageKind } from "@ft/shared/config";
import { ensureCachedImage } from "@/lib/images/cached-image";
import { buildCachedImagePaths } from "./cached-image-paths";

export interface CachedImageHandlerConfig<TEntity> {
  kind: CachedImageKind;
  findById: (id: number) => Promise<TEntity | null | undefined>;
  getSourceUrl: (entity: TEntity) => string | null | undefined;
  notFoundCode: "BOOK_NOT_FOUND" | "AGENT_NOT_FOUND";
  missingImageDetails: string;
}

export function createCachedImageHandler<TEntity>({
  kind,
  findById,
  getSourceUrl,
  notFoundCode,
  missingImageDetails,
}: CachedImageHandlerConfig<TEntity>) {
  return async function cachedImageHandler(
    req: Request,
    res: Response,
  ): Promise<unknown> {
    const id = Number(req.params.id);
    const entity = await findById(id);
    if (!entity) return res.sendError({ code: notFoundCode });

    const sourceUrl = getSourceUrl(entity);
    const { staticPath, cacheFilePath } = buildCachedImagePaths(
      kind,
      id,
      sourceUrl,
    );
    const cachedPath = await ensureCachedImage({
      sourceUrl,
      cacheFilePath,
      label: `${kind} for ${id}`,
    });
    if (!cachedPath) {
      return res.sendError({
        code: "NOT_FOUND",
        details: missingImageDetails,
      });
    }

    res.set({ "Cache-Control": "public, max-age=300" });
    return res.redirect(302, staticPath);
  };
}
