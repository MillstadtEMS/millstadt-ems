import { cookies } from "next/headers";
import { currentAdmin } from "./auth";
import { VISUAL_EDITOR_COOKIE, verifyVisualEditorToken } from "./visual-editor-auth";

// A query string selects preview mode. Only a signed-in editor may read drafts.
export async function canPreviewDrafts(request: string | string[] | undefined) {
  if (request !== "ve") return false;
  const token = (await cookies()).get(VISUAL_EDITOR_COOKIE)?.value;
  return Boolean(token && verifyVisualEditorToken(token) && await currentAdmin());
}
