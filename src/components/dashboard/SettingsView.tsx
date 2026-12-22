"use client";

import Link from "next/link";
import {
  Bell,
  Download,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Palette,
  ShieldBan,
  UserX,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { PersonRow } from "@/components/community/FollowLists";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { authClient } from "@/lib/auth-client";
import { clearClientSession } from "@/lib/client-session";
import type { PersonCard } from "@/lib/community";
import { THEMES } from "@/lib/themes";
import { isDemoEmail } from "@/lib/auth-errors";
import { authedFetch, sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import Audience, { type Rule } from "./Audience";

type NotifyKey =
  | "follows"
  | "comments"
  | "appreciations"
  | "newWorks"
  | "reviews"
  | "messages";
export type SettingsUser = {
  _id: string;
  email: string;
  hidden?: boolean;
  followersPublic?: boolean;
  followingPublic?: boolean;
  showCity?: boolean;
  personalize?: boolean;
  commentsFrom?: Rule;
  messagesFrom?: Rule;
  invitesFrom?: Rule;
  readReceipts?: boolean;
  reviewsAs?: "name" | "city";
  showStudios?: boolean;
  noIndex?: boolean;
  notify?: Partial<Record<NotifyKey, boolean>>;
  followerCount?: number;
  followingCount?: number;
  makesArt?: boolean;
  role?: string;
};

const SECTIONS = [
  ["privacy", "Privacy", Lock],
  ["notifications", "Notifications", Bell],
  ["blocked", "Blocked", ShieldBan],
  ["account", "Account", KeyRound],
  ["appearance", "Appearance", Palette],
  ["close", "Close account", UserX],
] as const;

const NOTIFY: {
  key: NotifyKey;
  label: string;
  text: string;
  explorerText?: string;
  shop?: boolean;
  artist?: boolean;
}[] = [
  {
    key: "follows",
    label: "New followers",
    text: "When someone starts following you.",
  },
  {
    key: "messages",
    label: "New conversations",
    text: "When someone writes to you for the first time. New messages in a conversation show on the messages icon.",
  },
  {
    key: "comments",
    label: "Comments and replies",
    text: "On your posts and works, and replies to your comments.",
    explorerText: "Replies to your comments.",
  },
  {
    key: "appreciations",
    label: "Appreciations",
    text: "When someone appreciates your post or work.",
    artist: true,
  },
  {
    key: "newWorks",
    label: "New works from people you follow",
    text: "When an artist you follow offers a new work.",
  },
  {
    key: "reviews",
    label: "New reviews",
    text: "When a collector reviews a work from your shop.",
    shop: true,
  },
];

export default function SettingsView({
  me,
  shopOwner,
}: {
  me: SettingsUser;
  shopOwner: boolean;
}) {
  const artist = shopOwner || Boolean(me.makesArt) || me.role === "seller";
  const [state, setState] = useState({
    hidden: Boolean(me.hidden),
    followersPublic: me.followersPublic !== false,
    followingPublic: me.followingPublic !== false,
    showCity: me.showCity !== false,
    personalize: me.personalize !== false,
    commentsFrom: me.commentsFrom ?? "everyone",
    messagesFrom: me.messagesFrom ?? "everyone",
    invitesFrom: me.invitesFrom ?? "everyone",
    readReceipts: me.readReceipts !== false,
    reviewsAs: me.reviewsAs ?? "name",
    showStudios: me.showStudios !== false,
    noIndex: Boolean(me.noIndex),
    notify: {
      follows: true,
      comments: true,
      appreciations: true,
      newWorks: true,
      reviews: true,
      messages: true,
      ...me.notify,
    },
  });
  const [confirmHide, setConfirmHide] = useState(false);
  // Below lg the tabs show one section at a time instead of one long page; the address keeps the open section,
  // so links like settings#appearance open it. From lg every section shows and the tabs jump down the page.
  const [active, setActive] = useState<string>("privacy");
  useEffect(() => {
    const read = () => {
      const id = window.location.hash.slice(1);
      if (!SECTIONS.some(([key]) => key === id)) return;
      setActive(id);
      // the page is drawn after the browser looked for the anchor, so go to it once it exists
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const save = async (
    patch: Record<string, unknown>,
    apply: () => void,
    message = "Saved",
  ) => {
    const before = state;
    apply();
    try {
      await sendJson("/users/me/settings", "PATCH", patch);
      toast.success(message);
    } catch (error) {
      setState(before);
      toast.error((error as Error).message);
    }
  };

  const toggle =
    (key: "followersPublic" | "followingPublic" | "showCity" | "personalize" | "readReceipts" | "showStudios" | "noIndex") =>
    (value: boolean) =>
      save({ [key]: value }, () => setState((s) => ({ ...s, [key]: value })));

  return (
    <div className="grid max-w-4xl gap-8 lg:grid-cols-[180px_1fr]">
      <nav
        aria-label="Settings sections"
        className="scroll-shade-x flex gap-2 overflow-x-auto [--shade-base:var(--background)] lg:sticky lg:top-24 lg:flex-col lg:self-start"
      >
        {SECTIONS.map(([id, label, Icon]) => (
          <a
            key={id}
            href={`#${id}`}
            onClick={() => setActive(id)}
            aria-current={active === id ? "true" : undefined}
            className="flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-sm text-muted-foreground hover:bg-soft hover:text-foreground max-lg:aria-[current]:bg-foreground max-lg:aria-[current]:text-background"
          >
            <Icon className="size-4" aria-hidden /> {label}
          </a>
        ))}
      </nav>

      <div className="flex min-w-0 flex-col gap-8">
        <Section
          active={active}
          id="privacy"
          title="Privacy"
          text="Choose what people can see and who can reach you."
        >
          <Row
            icon={<EyeOff className="size-4" aria-hidden />}
            label="Hidden profile"
            text={
              shopOwner
                ? "While your shop is open your profile stays visible, so collectors can find your works."
                : "Nobody can see your profile, find you in search, follow you or start a conversation with you, and you cannot follow anyone or start new conversations. Your posts are hidden from others. Orders, reviews, comments and conversations you already have stay as they are."
            }
          >
            <Switch
              checked={state.hidden}
              disabled={shopOwner}
              aria-label="Hidden profile"
              onCheckedChange={(value) =>
                value
                  ? setConfirmHide(true)
                  : save(
                      { hidden: false },
                      () => setState((s) => ({ ...s, hidden: false })),
                      "Your profile is visible again",
                    )
              }
            />
          </Row>
          <Row
            label="Show who follows me"
            text="Off means only you can open your followers list. The number still shows."
          >
            <Switch
              checked={state.followersPublic}
              onCheckedChange={toggle("followersPublic")}
              aria-label="Show who follows me"
              disabled={state.hidden}
            />
          </Row>
          <Row
            label="Show who I follow"
            text="Off means only you can open the list of people you follow."
          >
            <Switch
              checked={state.followingPublic}
              onCheckedChange={toggle("followingPublic")}
              aria-label="Show who I follow"
              disabled={state.hidden}
            />
          </Row>
          <Row
            label="Show my city"
            text="Your city appears on your profile and your posts."
          >
            <Switch
              checked={state.showCity}
              onCheckedChange={toggle("showCity")}
              aria-label="Show my city"
            />
          </Row>
          <Row
            label="Personalised suggestions"
            text="Order Discover and suggest artists from the works you save, buy and appreciate, the artists and kinds of posts you engage with, and who the people you follow follow. Nobody else sees this. Off shows what is popular instead."
          >
            <Switch
              checked={state.personalize}
              onCheckedChange={toggle("personalize")}
              aria-label="Personalised suggestions"
            />
          </Row>
          {artist && (
            <Audience
              label="Who can comment on my posts"
              value={state.commentsFrom}
              onChange={(value) =>
                save({ commentsFrom: value }, () =>
                  setState((s) => ({ ...s, commentsFrom: value })),
                )
              }
              note="Questions on works for sale stay open to everyone, so collectors can always ask about a piece."
            />
          )}
          <Audience
            label="Who can message me"
            value={state.messagesFrom}
            onChange={(value) =>
              save({ messagesFrom: value }, () =>
                setState((s) => ({ ...s, messagesFrom: value })),
              )
            }
            note="This applies to new conversations. People can always ask you about one of your works, and conversations you already have carry on."
          />
          <Row
            label="Read receipts"
            text="Show people when you have read their messages. Turn it off and you will not see when others read yours either."
          >
            <Switch
              checked={state.readReceipts}
              onCheckedChange={toggle("readReceipts")}
              aria-label="Read receipts"
            />
          </Row>
          <Audience
            label="How my reviews are signed"
            value={state.reviewsAs}
            options={[
              ["name", "My name"],
              ["city", state.showCity ? "Collector in my city" : "Collector"],
            ]}
            onChange={(value) =>
              save({ reviewsAs: value }, () =>
                setState((s) => ({ ...s, reviewsAs: value })),
              )
            }
            note="Applies to every review you have written and will write. Studios still see who you are on the order."
          />
          <Audience
            label="Who can invite me to a studio"
            value={state.invitesFrom}
            onChange={(value) =>
              save({ invitesFrom: value }, () =>
                setState((s) => ({ ...s, invitesFrom: value })),
              )
            }
            note="People I follow also covers studios you follow."
          />
          <Row
            label="Show my studios on my profile"
            text="The studios you run or work at appear on your profile, and you appear on their pages. Studio owners always appear on their own studio's page."
          >
            <Switch
              checked={state.showStudios}
              onCheckedChange={toggle("showStudios")}
              aria-label="Show my studios on my profile"
            />
          </Row>
          <Row
            label="Keep my profile out of search engines"
            text="Asks Google and other search engines not to list your profile. People on Khayal can still find you unless your profile is hidden."
          >
            <Switch
              checked={state.noIndex}
              onCheckedChange={toggle("noIndex")}
              aria-label="Keep my profile out of search engines"
            />
          </Row>
        </Section>

        <Section
          active={active}
          id="notifications"
          title="Notifications"
          text="Choose what lands in your bell. Orders, payments, refunds and decisions about your account always reach you."
        >
          {NOTIFY.filter(
            (item) => (!item.shop || shopOwner) && (!item.artist || artist),
          ).map((item) => (
            <Row key={item.key} label={item.label} text={!artist && item.explorerText ? item.explorerText : item.text}>
              <Switch
                checked={state.notify[item.key] !== false}
                aria-label={item.label}
                onCheckedChange={(value) =>
                  save({ notify: { [item.key]: value } }, () =>
                    setState((s) => ({
                      ...s,
                      notify: { ...s.notify, [item.key]: value },
                    })),
                  )
                }
              />
            </Row>
          ))}
        </Section>

        <Section
          active={active}
          id="blocked"
          title="Blocked accounts"
          text="Blocked people cannot see your profile or posts, follow you, message you or comment on your posts. They are not told."
        >
          <BlockedList />
        </Section>

        <Section
          active={active}
          id="account"
          title="Account"
          text={`Signed in as ${me.email}.`}
        >
          {isDemoEmail(me.email) ? (
            <DemoNote />
          ) : (
            <PasswordForm />
          )}
          <div className="flex flex-wrap gap-3 border-t pt-5">
            <Button
              variant="outline"
              className="rounded-full"
              disabled={isDemoEmail(me.email)}
              onClick={async () => {
                const result = await authClient.revokeOtherSessions();
                if (result.error)
                  toast.error(
                    result.error.message ?? "Could not sign out other devices",
                  );
                else toast.success("Signed out on every other device");
              }}
            >
              <LogOut className="size-4" aria-hidden /> Log out other devices
            </Button>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={download}
            >
              <Download className="size-4" aria-hidden /> Download my data
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Your download is a JSON file with your profile, posts, comments,
            follows, orders, reviews and applications.
          </p>
        </Section>

        <Section
          active={active}
          id="appearance"
          title="Appearance"
          text="Your theme is saved on this device."
        >
          <ThemeGrid />
        </Section>

        <Section
          active={active}
          id="close"
          title="Close account"
          text="Closing your account removes it for good. It cannot be undone."
        >
          {isDemoEmail(me.email) ? <DemoNote /> : <CloseAccount shopOwner={shopOwner} />}
        </Section>
      </div>

      <AlertDialog open={confirmHide} onOpenChange={setConfirmHide}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hide your profile?</AlertDialogTitle>
            <AlertDialogDescription>
              Your {me.followerCount ?? 0} follower
              {me.followerCount === 1 ? "" : "s"} and the{" "}
              {me.followingCount ?? 0}{" "}
              {me.followingCount === 1 ? "person" : "people"} you follow will be
              removed, and nobody will be able to find or follow you. Turning it
              off later does not bring those follows back.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep visible</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                save(
                  { hidden: true },
                  () => setState((s) => ({ ...s, hidden: true })),
                  "Your profile is hidden",
                )
              }
            >
              Hide my profile
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

async function download() {
  try {
    const data = await authedFetch<unknown>("/users/me/export");
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `khayal-data-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    toast.error((error as Error).message);
  }
}

function Section({
  id,
  active,
  title,
  text,
  children,
}: {
  id: string;
  active: string;
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn("flex scroll-mt-24 flex-col gap-5 border bg-card p-6 sm:p-8", active !== id && "max-lg:hidden")}
    >
      <div>
        <h2 className="text-2xl">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      </div>
      {children}
    </section>
  );
}

function Row({
  icon,
  label,
  text,
  children,
}: {
  icon?: React.ReactNode;
  label: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-6 border-t pt-5 first:border-0 first:pt-0">
      <div>
        <p className="flex items-center gap-2 font-semibold">
          {icon}
          {label}
        </p>
        <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
      </div>
      <div className="pt-1">{children}</div>
    </div>
  );
}

function BlockedList() {
  const [people, setPeople] = useState<PersonCard[] | null>(null);
  useEffect(() => {
    authedFetch<PersonCard[]>("/users/me/blocked")
      .then(setPeople)
      .catch(() => setPeople([]));
  }, []);
  if (!people) return <div className="h-16 animate-pulse bg-soft" />;
  if (people.length === 0)
    return (
      <p className="text-sm text-muted-foreground">
        You have not blocked anyone. You can block someone from the menu on
        their profile.
      </p>
    );
  return (
    <div className="flex flex-col">
      {people.map((person) => (
        <PersonRow
          key={person._id}
          person={person}
          action={
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={async () => {
                try {
                  await sendJson(`/users/${person._id}/block`, "DELETE");
                  setPeople((list) =>
                    (list ?? []).filter((p) => p._id !== person._id),
                  );
                  toast.success(`${person.name} is unblocked`);
                } catch (error) {
                  toast.error((error as Error).message);
                }
              }}
            >
              Unblock
            </Button>
          }
        />
      ))}
    </div>
  );
}

// Shared demo accounts are used by every visitor, so nobody can lock the others out of them.
function DemoNote() {
  return (
    <p className="rounded-xl border bg-soft px-4 py-3 text-sm text-muted-foreground">
      Not available on demo accounts. This one is shared by every visitor, so its password, sign-ins and the account itself stay as they are.{" "}
      <Link href="/register" className="font-medium text-foreground underline underline-offset-4">
        Create your own account
      </Link>{" "}
      to try these.
    </p>
  );
}

const CONFIRM_WORD = "close";

function CloseAccount({ shopOwner }: { shopOwner: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = (value: boolean) => {
    setOpen(value);
    if (!value) {
      setPassword("");
      setTyped("");
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (typed.trim().toLowerCase() !== CONFIRM_WORD) return;
    setBusy(true);
    const result = await authClient.deleteUser(password ? { password } : {});
    setBusy(false);
    if (result.error) {
      const expired = result.error.code === "SESSION_EXPIRED";
      toast.error(
        expired
          ? "For your safety, enter your password, or sign out and sign in again, then try once more."
          : (result.error.message ?? "Your account could not be closed"),
      );
      return;
    }
    toast.success(
      "Your account is closed. Thank you for spending time on Khayal.",
    );
    clearClientSession();
    router.push("/");
    router.refresh();
  };

  return (
    <>
      <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-muted-foreground">
        <li>
          Your profile, posts, comments, appreciations, follows, saved works and
          notifications are deleted.
        </li>
        <li>
          Orders you placed stay with the artist for their records, with your
          name and address removed. Your reviews stay as &ldquo;Former
          collector&rdquo;.
        </li>
        <li>
          You can download your data first from the Account section above.
        </li>
        {shopOwner && (
          <li>
            Your shop is open, so write to us from the Contact page first. We
            will help you close it and look after your works and orders.
          </li>
        )}
      </ul>
      <Button
        variant="outline"
        className="w-fit rounded-full border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
        disabled={shopOwner}
        onClick={() => reset(true)}
      >
        <UserX className="size-4" aria-hidden /> Close my account
      </Button>

      <AlertDialog open={open} onOpenChange={reset}>
        <AlertDialogContent>
          <form onSubmit={submit} className="flex flex-col gap-4">
            <AlertDialogHeader>
              <AlertDialogTitle>Close your account?</AlertDialogTitle>
              <AlertDialogDescription>
                This removes your profile and everything you shared. If you have
                an order on its way, we will ask you to wait until it arrives.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="flex flex-col gap-2">
              <Label htmlFor="close-password">Your password</Label>
              <Input
                id="close-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Signed in with Google? Leave this empty.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="close-confirm">
                Type <span className="font-mono">{CONFIRM_WORD}</span> to
                confirm
              </Label>
              <Input
                id="close-confirm"
                autoComplete="off"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
              />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel type="button">
                Keep my account
              </AlertDialogCancel>
              <Button
                type="submit"
                className="bg-destructive text-white hover:bg-destructive/90"
                disabled={busy || typed.trim().toLowerCase() !== CONFIRM_WORD}
              >
                {busy ? "Closing..." : "Close account"}
              </Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [others, setOthers] = useState(true);
  const [busy, setBusy] = useState(false);
  const weak =
    next.length > 0 &&
    (next.length < 6 || !/[A-Z]/.test(next) || !/[a-z]/.test(next));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (weak || !current || !next) return;
    setBusy(true);
    const result = await authClient.changePassword({
      currentPassword: current,
      newPassword: next,
      revokeOtherSessions: others,
    });
    setBusy(false);
    if (result.error) {
      toast.error(result.error.message ?? "Your password could not be changed");
      return;
    }
    setCurrent("");
    setNext("");
    toast.success("Your password was changed");
  };

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-2">
        <Label htmlFor="current-password">Current password</Label>
        <Input
          id="current-password"
          type="password"
          autoComplete="current-password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="new-password">New password</Label>
        <Input
          id="new-password"
          type="password"
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          aria-invalid={weak}
        />
        {weak && (
          <p className="text-xs text-destructive">
            At least 6 characters with an uppercase and a lowercase letter.
          </p>
        )}
      </div>
      <label className="flex items-center gap-2 text-sm text-muted-foreground sm:col-span-2">
        <input
          type="checkbox"
          checked={others}
          onChange={(e) => setOthers(e.target.checked)}
          className="size-4 accent-[var(--primary)]"
        />
        Log out of other devices too
      </label>
      <Button
        type="submit"
        className="w-fit rounded-full"
        disabled={busy || weak || !current || !next}
      >
        {busy ? "Changing..." : "Change password"}
      </Button>
    </form>
  );
}

function ThemeGrid() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {THEMES.map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={() => setTheme(item.key)}
          aria-pressed={mounted && theme === item.key}
          className={cn(
            "overflow-hidden rounded-xl border text-left transition-colors",
            mounted && theme === item.key
              ? "border-primary ring-2 ring-primary/30"
              : "hover:border-foreground/30",
          )}
        >
          <span
            className="flex h-14 items-end gap-1.5 p-2.5"
            style={{ background: item.swatch.bg }}
          >
            <span
              className="h-6 flex-1 rounded"
              style={{ background: item.swatch.surface }}
            />
            <span
              className="size-6 rounded-full"
              style={{ background: item.swatch.accent }}
            />
          </span>
          <span className="block px-3 py-2 text-sm font-semibold">
            {item.name}
          </span>
        </button>
      ))}
    </div>
  );
}
