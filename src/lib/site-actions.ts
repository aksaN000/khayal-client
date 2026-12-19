"use server";

import { updateTag } from "next/cache";
import { getServerSession } from "./server-api";

// After an admin switches between Demo and Live, every page reads the new mode and fresh content on its next request.
export async function siteChanged() {
  const session = await getServerSession();
  if ((session?.user as { role?: string } | undefined)?.role !== "admin") return;
  updateTag("site");
  updateTag("public");
}
