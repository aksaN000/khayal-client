"use client";

import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { MenuAction, MenuFace, MenuSection } from "@/components/ui/menu-parts";
import { setIdentity } from "@/lib/identity";
import { unreadFor, useUnreadCounts } from "@/lib/messages";
import type { MyStudio } from "@/lib/studio";

export type Personal = { name: string; image: string | null; label: string; home: string };

// Choosing who you use Khayal as. On a dashboard it also takes you to that identity's dashboard.
export function useSwitchIdentity(personal: Personal) {
  const router = useRouter();
  const pathname = usePathname();
  return (studio: MyStudio | null) => {
    setIdentity(studio?._id ?? null);
    if (pathname.startsWith("/dashboard")) router.push(studio ? `/dashboard/studio/${studio._id}` : personal.home);
    toast.success(`You are now using Khayal as ${studio?.name ?? personal.name}`);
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
