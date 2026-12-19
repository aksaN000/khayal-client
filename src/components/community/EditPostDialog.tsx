"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Post } from "@/lib/community";
import { sendJson } from "@/lib/use-api";

export default function EditPostDialog({ post, actAs = null, open, onOpenChange, onSaved }: { post: Post; actAs?: string | null; open: boolean; onOpenChange: (open: boolean) => void; onSaved: (post: Post) => void }) {
  const [caption, setCaption] = useState(post.caption);
  const [busy, setBusy] = useState(false);
  const min = post.images.length ? 2 : 10;

  const save = async () => {
    setBusy(true);
    try {
      const updated = await sendJson<Post>(`/posts/${post._id}`, "PATCH", { caption: caption.trim() }, actAs);
      toast.success("Post updated");
      onSaved(updated);
      onOpenChange(false);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit post</DialogTitle>
          <DialogDescription>Photos stay as they are. The post is marked as edited.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <Label htmlFor="edit-caption">Caption</Label>
          <Textarea id="edit-caption" rows={5} value={caption} onChange={(event) => setCaption(event.target.value.slice(0, 1000))} />
          <p className="text-right text-xs text-muted-foreground">{caption.length} / 1000</p>
        </div>
        <DialogFooter>
          <Button variant="ghost" className="rounded-full" onClick={() => onOpenChange(false)} disabled={busy}>
            Cancel
          </Button>
          <Button className="rounded-full" onClick={save} disabled={busy || caption.trim().length < min}>
            {busy ? "Saving..." : "Save changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
