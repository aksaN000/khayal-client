import type { Metadata } from "next";
import MessagesView from "@/components/messages/MessagesView";
import { requireRole } from "@/lib/require-role";

export const metadata: Metadata = { title: "Messages", robots: { index: false } };

const id = (value: string | string[] | undefined) => (typeof value === "string" && /^[a-f\d]{24}$/i.test(value) ? value : null);

export default async function MessagesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  await requireRole(`/messages${params.to ? `?to=${id(params.to) ?? ""}` : ""}`, "user", "seller");
  return <MessagesView conversationId={id(params.c)} personId={id(params.to)} workId={id(params.work)} />;
}
