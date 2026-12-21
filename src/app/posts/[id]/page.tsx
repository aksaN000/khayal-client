import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import PostCard from "@/components/community/PostCard";
import { ApiError } from "@/lib/api";
import type { Post } from "@/lib/community";
import { serverFetch } from "@/lib/server-api";

const getPost = cache(async (id: string) => {
  try {
    return await serverFetch<Post>(`/posts/${id}`);
  } catch (error) {
    if (error instanceof ApiError && [400, 404].includes(error.status)) return null;
    throw error;
  }
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const post = await getPost((await params).id);
  if (!post) return { title: "Post not found" };
  const name = post.author.businessName ?? post.author.name;
  return { title: `${name} on Khayal`, description: post.caption.slice(0, 160), openGraph: { images: post.images[0] ? [{ url: post.images[0].url }] : [] } };
}

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const post = await getPost((await params).id);
  if (!post) notFound();
  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-8 px-5 pb-24 pt-10 sm:px-8">
      <Link href="/feed" className="inline-flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden /> Back to the feed
      </Link>
      {/* the page's heading for screen readers; the card shows the same name visually */}
      <h1 className="sr-only">Post by {post.author.businessName ?? post.author.name}</h1>
      <PostCard post={post} expanded />
    </div>
  );
}
