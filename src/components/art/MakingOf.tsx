import Image from "next/image";
import Link from "next/link";
import { kindLabel, type Post } from "@/lib/community";

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" });

// The posts a studio or artist shared about this work, oldest first, so they read as the story of how it was made.
export default function MakingOf({ posts, by }: { posts: Post[]; by: string }) {
  if (posts.length === 0) return null;
  return (
    <section className="grid gap-10 border-t py-16 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <p className="eyebrow text-xs font-semibold text-muted-foreground">From the studio</p>
        <h2 className="mt-3 text-4xl">{posts.length > 1 ? "How it was made" : "A note from the studio"}</h2>
        <p className="mt-3 max-w-sm text-muted-foreground">
          {by}&apos;s own {posts.length > 1 ? "posts" : "post"} about this work{posts.length > 1 ? ", oldest first" : ""}.
        </p>
      </div>
      <ol className="relative flex flex-col gap-8 border-l pl-8">
        {posts.map((post) => {
          const image = post.images[0];
          const label = kindLabel(post);
          return (
            <li key={post._id} className="relative">
              <span className="absolute -left-[2.35rem] top-1.5 size-3 rounded-full border-2 border-background bg-primary" aria-hidden />
              <p className="text-xs text-muted-foreground">
                {day.format(new Date(post.createdAt))}
                {label ? ` · ${label}` : ""}
              </p>
              <div className="mt-2 flex gap-4">
                <p className="min-w-0 flex-1 leading-relaxed">{post.caption}</p>
                {image && (
                  <span className="relative size-20 shrink-0 bg-mat sm:size-24">
                    <Image src={image.thumb ?? image.url} alt={image.alt ?? ""} fill sizes="96px" className="object-contain p-1.5" />
                  </span>
                )}
              </div>
              <Link href={`/posts/${post._id}`} className="mt-2 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline">
                Read the post
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
