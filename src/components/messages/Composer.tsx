"use client";

import { CornerUpLeft, ImagePlus, Loader2, Pencil, SendHorizontal, X } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState } from "react";
import { toast } from "sonner";
import type { MessagePhoto, MessageWork } from "@/lib/messages";
import { uploadImageFull } from "@/lib/upload";

const MAX_PHOTOS = 4;

function Strip({ icon: Icon, title, text, onClear, label }: { icon: typeof Pencil; title: string; text: string; onClear: () => void; label: string }) {
  return (
    <div className="mb-2 flex items-center gap-3 border-l-2 border-primary bg-background px-3 py-1.5 text-sm">
      <Icon className="size-4 shrink-0 text-primary" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-primary">{title}</span>
        <span className="block truncate text-muted-foreground">{text}</span>
      </span>
      <button type="button" onClick={onClear} className="flex size-7 items-center justify-center rounded-full hover:bg-soft" aria-label={label}>
        <X className="size-4" />
      </button>
    </div>
  );
}

export type Outgoing = { text: string; work: MessageWork | null; images: MessagePhoto[] };

export default function Composer({
  onSend,
  work,
  onClearWork,
  placeholder = "Write a message",
  compact,
  replying,
  onCancelReply,
  editing,
  onCancelEdit,
  onTyping,
}: {
  onSend: (message: Outgoing) => void;
  work: MessageWork | null;
  onClearWork: () => void;
  placeholder?: string;
  compact?: boolean;
  replying?: { name: string; text: string } | null;
  onCancelReply?: () => void;
  // the message being edited; its text fills the box (the parent remounts the composer for each edit)
  editing?: { text: string } | null;
  onCancelEdit?: () => void;
  onTyping?: () => void;
}) {
  const id = useId();
  const [text, setText] = useState(editing?.text ?? "");
  const [photos, setPhotos] = useState<MessagePhoto[]>([]);
  const [uploading, setUploading] = useState(0);
  const picker = useRef<HTMLInputElement>(null);
  const ready = !uploading && (text.trim().length > 0 || (!editing && (work !== null || photos.length > 0)));

  const submit = () => {
    if (!ready) return;
    onSend({ text: text.trim(), work: editing ? null : work, images: editing ? [] : photos });
    setText("");
    setPhotos([]);
    onClearWork();
  };

  const addPhotos = async (files: FileList | null) => {
    const chosen = [...(files ?? [])].slice(0, MAX_PHOTOS - photos.length);
    if (!chosen.length) return;
    setUploading((n) => n + chosen.length);
    await Promise.all(
      chosen.map((file) =>
        uploadImageFull(file)
          .then((photo) => setPhotos((list) => [...list, { url: photo.url, thumb: photo.thumb }].slice(0, MAX_PHOTOS)))
          .catch((error: Error) => toast.error(error.message))
          .finally(() => setUploading((n) => n - 1)),
      ),
    );
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className={compact ? "border-t bg-card p-2.5" : "border-t bg-card p-3 sm:p-4"}
    >
      {editing && onCancelEdit && <Strip icon={Pencil} title="Editing your message" text={editing.text} onClear={onCancelEdit} label="Stop editing" />}
      {!editing && replying && onCancelReply && <Strip icon={CornerUpLeft} title={`Replying to ${replying.name}`} text={replying.text} onClear={onCancelReply} label="Cancel the reply" />}
      {!editing && work && (
        <div className="mb-2 flex items-center gap-3 border bg-background p-2 text-sm">
          <span className="relative size-10 shrink-0 bg-soft">{work.image && <Image src={work.image} alt="" fill sizes="40px" className="object-cover" />}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-muted-foreground">About this work</span>
            <span className="block truncate font-medium">{work.title}</span>
          </span>
          <button type="button" onClick={onClearWork} className="flex size-8 items-center justify-center rounded-full hover:bg-soft" aria-label="Remove the work">
            <X className="size-4" />
          </button>
        </div>
      )}
      {!editing && (photos.length > 0 || uploading > 0) && (
        <div className="mb-2 flex flex-wrap gap-2">
          {photos.map((photo) => (
            <span key={photo.url} className="relative size-16 overflow-hidden rounded-lg bg-soft">
              <Image src={photo.thumb} alt="" fill sizes="64px" className="object-cover" />
              <button
                type="button"
                onClick={() => setPhotos((list) => list.filter((p) => p.url !== photo.url))}
                className="absolute right-0.5 top-0.5 flex size-5 items-center justify-center rounded-full bg-background/90"
                aria-label="Remove the photo"
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
          {Array.from({ length: uploading }).map((_, index) => (
            <span key={index} className="flex size-16 items-center justify-center rounded-lg bg-soft" aria-label="Uploading">
              <Loader2 className="size-4 animate-spin text-muted-foreground" />
            </span>
          ))}
        </div>
      )}
      <div className="flex items-end gap-1.5">
        {!editing && (
          <>
            <input ref={picker} type="file" accept="image/*" multiple hidden onChange={(event) => void addPhotos(event.target.files).finally(() => (event.target.value = ""))} />
            <button
              type="button"
              onClick={() => picker.current?.click()}
              disabled={photos.length + uploading >= MAX_PHOTOS}
              className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-soft hover:text-foreground disabled:opacity-40"
              aria-label="Add photos"
            >
              <ImagePlus className="size-5" />
            </button>
          </>
        )}
        <label htmlFor={id} className="sr-only">
          Message
        </label>
        <textarea
          id={id}
          value={text}
          autoFocus={Boolean(editing || replying)}
          onChange={(event) => {
            setText(event.target.value);
            if (event.target.value) onTyping?.();
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              submit();
            }
            if (event.key === "Escape") (editing ? onCancelEdit : onCancelReply)?.();
          }}
          rows={1}
          maxLength={2000}
          placeholder={placeholder}
          className="field-sizing-content max-h-40 min-h-11 min-w-0 flex-1 resize-none rounded-[22px] border border-foreground/35 bg-background px-4 py-2.5 text-[15px] outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="submit"
          disabled={!ready}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          aria-label={editing ? "Save the edit" : "Send"}
        >
          {editing ? <Pencil className="size-4" /> : <SendHorizontal className="size-5" />}
        </button>
      </div>
      {!compact && <p className="mt-1.5 hidden px-2 text-xs text-muted-foreground sm:block">Enter to send, Shift and Enter for a new line.</p>}
    </form>
  );
}
