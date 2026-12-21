"use client";

import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { MenuAction, MenuFace, MenuSection } from "@/components/ui/menu-parts";
import { currentIdentity, setIdentity } from "@/lib/identity";
import { unreadFor, useUnreadCounts } from "@/lib/messages";
import type { MyStudio } from "@/lib/studio";

export type Personal = { name: string; image: string | null; label: string; home: string };

// Choosing who you use Khayal as. On a dashboard it also takes you to that identity's dashboard.
export function useSwitchIdentity(personal: Personal) {
  const router = useRouter();
  const pathname = usePathname();
  return (studio: MyStudio | null) => {
    const before = currentIdentity();
    const moved = pathname.startsWith("/dashboard");
    setIdentity(studio?._id ?? null);
    if (moved) router.push(studio ? `/dashboard/studio/${studio._id}` : personal.home);
    // the same words as every other way of switching, with a way back
    toast(studio ? `You are now working as ${studio.name}` : "You are working as yourself again", {
      description: studio ? "Messages, posts and replies you send go out as the studio." : "Messages, posts and replies you send go out under your own name.",
      action: {
        label: "Switch back",
        onClick: () => {
          setIdentity(before);
          if (moved) router.back();
        },
      },
    });
  };
}

export default function IdentityChoices({ personal, studios, current, title = "Use Khayal as" }: { personal: Personal; studios: MyStudio[]; current: MyStudio | null; title?: string }) {
  const counts = useUnreadCounts();
  const choose = useSwitchIdentity(personal);
  const style = (active: boolean) => (active ? "bg-soft" : undefined);
  return (
    <MenuSection title={title}>
      <MenuAction
        onSelect={() => current && choose(null)}
        lead={<MenuFace name={personal.name} image={personal.image} size={28} />}
        title={`${personal.name} (you)`}
        text={personal.label}
        badge={current ? unreadFor(counts, null) : 0}
        className={style(!current)}
      />
      {studios.map((studio) => (
        <MenuAction
          key={studio._id}
          onSelect={() => current?._id !== studio._id && choose(studio)}
          lead={<MenuFace name={studio.name} image={studio.image} size={28} />}
          title={studio.name}
          text={studio.roleName}
          badge={current?._id === studio._id ? 0 : unreadFor(counts, studio._id)}
          className={style(current?._id === studio._id)}
        />
      ))}
    </MenuSection>
  );
}
