import { Inbox } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState, PageTitle } from "@/components/dashboard/ui";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "Messages" };

type Message = { _id: string; name: string; email: string; topic: string; message: string; createdAt: string };

const when = (value: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(value));

export default async function MessagesPage() {
  const messages = await serverFetch<Message[]>("/contact").catch(() => [] as Message[]);
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Messages" description="Notes sent through the contact page." />
      {messages.length === 0 ? (
        <EmptyState icon={Inbox} title="No messages yet" text="Messages from the contact page will appear here." />
      ) : (
        <ul className="flex flex-col gap-4">
          {messages.map((message) => (
            <li key={message._id} className="border bg-card p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold">
                  {message.name} <span className="font-normal text-muted-foreground">· {message.email}</span>
                </p>
                <span className="text-sm text-muted-foreground">{when(message.createdAt)}</span>
              </div>
              <p className="mt-1 text-sm text-primary">{message.topic}</p>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed">{message.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
