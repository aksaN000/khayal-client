import type { Metadata } from "next";
import MessagesView from "@/components/messages/MessagesView";
import { studioFor } from "../studio";

export const metadata: Metadata = { title: "Studio inbox", robots: { index: false } };

const id = (value: string | string[] | undefined) => (typeof value === "string" && /^[a-f\d]{24}$/i.test(value) ? value : null);

export default async function StudioInboxPage({ params, searchParams }: PageProps<"/dashboard/studio/[id]/inbox">) {
  const [{ id: studioId }, query] = await Promise.all([params, searchParams]);
  const studio = await studioFor(studioId, "messages");
  return <MessagesView embedded title={`${studio.name} inbox`} conversationId={id(query.c)} personId={id(query.to)} workId={id(query.work)} />;
}
