"use client";

import { useMyStudios } from "./studio";

export type Note = { _id: string; type: string; message: string; link: string; read: boolean; createdAt: string; studio?: { id: string; name: string } };

// A note about one of your studios names that studio, so "your earnings" is never read as your own.
// Newer notes carry the studio; older ones are recognised by a link into the studio's workspace.
export function useNoteStudio() {
  const studios = useMyStudios(true);
  return (note: Note) => {
    if (note.studio) return note.studio.name;
    const id = note.link.match(/^\/dashboard\/studio\/([a-f\d]{24})/i)?.[1];
    return id ? (studios?.find((studio) => studio._id === id)?.name ?? "your studio") : null;
  };
}
