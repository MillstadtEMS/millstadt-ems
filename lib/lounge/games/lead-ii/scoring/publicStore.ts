import { BlobNotFoundError, BlobPreconditionFailedError, get, head, put } from "@vercel/blob";
import { decodeBoard, placeResult, type PublicEntry, type publicResult } from "./publicBoard";
import type { ScoreLevel } from "./submission";

// A small independent public file per category. It contains ONLY the same
// approved display names and points as the public board. No employee lookup,
// account identifier, play history or raw client text belongs in these files.
type Snapshot = { scores:PublicEntry[]; version:string|null };
export type BoardStore = {
  read(level:ScoreLevel):Promise<Snapshot>;
  write(level:ScoreLevel, rows:PublicEntry[], version:string|null):Promise<boolean>;
};
const path = (level:ScoreLevel) => "games/lead-ii/v1/"+level+".json";

export const publicStore:BoardStore = {
  async read(level) {
    const meta = await head(path(level)).catch(e => {
      if (e instanceof BlobNotFoundError) return null;
      throw e;
    });
    if (!meta) return {scores:[],version:null};
    if (!meta.etag || meta.size > 8192 || meta.pathname !== path(level)) throw new Error("Invalid score file");
    const url = new URL(meta.url);
    url.searchParams.set("v",meta.etag);
    const blob = await get(url.href,{access:"public"});
    if (!blob || blob.statusCode !== 200 || !blob.blob.etag) throw new Error("Score file unavailable");
    const raw = await new Response(blob.stream).json();
    if (blob.blob.etag.replaceAll('"',"") !== meta.etag.replaceAll('"',"")) throw new Error("Score file changed");
    return {scores:decodeBoard(raw,level),version:meta.etag};
  },
  async write(level,scores,version) {
    try {
      await put(path(level),JSON.stringify(decodeBoard(scores,level)),{
        access:"public", addRandomSuffix:false, contentType:"application/json", cacheControlMaxAge:60,
        ...(version ? {allowOverwrite:true,ifMatch:version} : {allowOverwrite:false}),
      });
      return true;
    } catch (e) {
      if (e instanceof BlobPreconditionFailedError) return false;
      if (!version && /already exists/i.test(e instanceof Error ? e.message : "")) return false;
      throw e;
    }
  },
};

export async function postBest(store:BoardStore, post:NonNullable<ReturnType<typeof publicResult>>, slot:string) {
  for (let attempt=0;attempt<3;attempt++) {
    const {scores,version} = await store.read(post.level);
    const updated = placeResult(scores,post,slot);
    if (updated.scores === scores || !updated.rank || await store.write(post.level,updated.scores,version)) {
      return updated;
    }
  }
  return null;
}
