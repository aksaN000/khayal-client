"use client";

import { SendHorizontal, X } from "lucide-react";
import Image from "next/image";
import { useId, useState } from "react";
import type { MessageWork } from "@/lib/messages";

export default function Composer({
  onSend,
  work,
  onClearWork,
  placeholder = "Write a message",
  compact,
}: {
  onSend: (text: string, work: MessageWork | null) => void;
  work: MessageWork | null;
  onClearWork: () => void;
  placeholder?: string;
  compact?: boolean;
}) {
  const id = useId();
  const [text, setText] = useState("");
  const ready = text.trim().length > 0 || work !== null;

  const submit = () => {
    if (!ready) return;
    onSend(text.trim(), work);
    setText("");
    onClearWork();
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className={compact ? "border-t bg-card p-2.5" : "border-t bg-card p-3 sm:p-4"}
    >
      {work && (
        <div className="mb-2 flex items-center gap-3 border bg-background p-2 text-sm">
          <span className="relative size-10 shrink-0 overflow-hidden bg-soft">{work.image && <Image src={work.image} alt="" fill sizes="40px" className="object-cover" />}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-muted-foreground">About this work</span>
            <span className="block truncate font-medium">{work.title}</span>
          </span>
          <button type="button" onClick={onClearWork} className="flex size-8 items-center justify-center rounded-full hover:bg-soft" aria-label="Remove the work">
            <X className="size-4" />
          </button>
        </div>
      )}
      <div className="flex items-end gap-2">
        <label htmlFor={id} className="sr-only">
          Message
        </label>
        <textarea
          id={id}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              submit();
            }
          }}
          rows={1}
          maxLength={2000}
          placeholder={placeholder}
          className="field-sizing-content max-h-40 min-h-11 min-w-0 flex-1 resize-none rounded-3xl border bg-background px-4 py-2.5 text-[15px] outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="submit"
          disabled={!ready}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          aria-label="Send"
        >
          <SendHorizontal className="size-5" />
        </button>
      </div>
      {!compact && <p className="mt-1.5 hidden px-2 text-xs text-muted-foreground sm:block">Enter to send, Shift and Enter for a new line.</p>}
    </form>
  );
}
