const STUDIO_PATH = /^\/dashboard\/studio\/([a-f\d]{24})/i;

export const studioIdFrom = (pathname: string) => pathname.match(STUDIO_PATH)?.[1] ?? null;

export const workspaceBase = (pathname: string) => {
  const id = studioIdFrom(pathname);
  return id ? `/dashboard/studio/${id}` : "/dashboard/seller";
};

export const sellerHref = (href: string, base: string) =>
  base === "/dashboard/seller" ? href : href.replace(/^\/dashboard\/seller\/(profile|studio)/, `${base}/settings`).replace(/^\/dashboard\/seller/, base);

export const actAsHeader = (studioId: string) => ({ "x-act-as": studioId });

export const inboxBase = (pathname: string) => {
  const id = studioIdFrom(pathname);
  return id ? `/dashboard/studio/${id}/inbox` : "/messages";
};

export const inboxFor = (studioId: string | null) => (studioId ? `/dashboard/studio/${studioId}/inbox` : "/messages");
