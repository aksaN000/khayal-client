"use client";

import { MoreHorizontal, Search, Users } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { DetailList, DetailSheet, downloadCsv, rowProps, SortHeader, TableToolbar } from "@/components/dashboard/table";
import { EmptyState, StatusBadge } from "@/components/dashboard/ui";
import Pagination from "@/components/Pagination";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Page } from "@/lib/listing";
import type { Role, SellerStatus } from "@/lib/types";
import ReasonDialog from "@/components/dashboard/ReasonDialog";
import StudioHandOver from "./StudioHandOver";
import { useApiData } from "@/lib/use-api-data";
import { useDebounced } from "@/lib/use-debounce";
import { taka } from "@/lib/listing";
import { sendJson } from "@/lib/use-api";
import { initials } from "@/lib/utils";

type AdminUser = {
  _id: string;
  verifyPending?: boolean;
  name: string;
  email: string;
  image?: string | null;
  role?: Role;
  sellerStatus?: SellerStatus;
  businessName?: string | null;
  city?: string | null;
  isBanned?: boolean;
  artistVerified?: boolean;
  makesArt?: boolean;
  kind?: "person" | "studio";
  createdAt: string;
};

type Action = "verify" | "unverify" | "openShop" | "closeShop" | "ban" | "unban";
type Pending = { user: AdminUser; action: Action };

const hasShop = (user: AdminUser) => user.role === "seller" && user.sellerStatus === "approved";

// What the team can do for each person, in one place for the table and the detail panel
function actionsFor(user: AdminUser): Action[] {
  if (user.role === "admin") return [];
  const list: Action[] = [];
  if (user.kind !== "studio") {
    if (hasShop(user)) list.push("closeShop");
    else {
      list.push(user.artistVerified ? "unverify" : "verify");
      list.push("openShop");
    }
  }
  list.push(user.isBanned ? "unban" : "ban");
  return list;
}

const ACTION: Record<Action, { label: string; title: (name: string) => string; text: string; reason?: boolean; danger?: boolean; done: (name: string) => string }> = {
  verify: { label: "Verify", title: (n) => `Verify ${n} as an artist?`, text: "They get the verified tick. Opening a shop stays a separate step.", done: (n) => `${n} is a verified artist` },
  unverify: { label: "Remove tick", title: (n) => `Remove ${n}'s verified tick?`, text: "They keep their account and posts; they are told your reason.", reason: true, danger: true, done: (n) => `${n} is no longer verified` },
  openShop: { label: "Open a shop", title: (n) => `Open a shop for ${n}?`, text: "They can offer works straight away, without the usual application, and get the verified tick.", done: (n) => `${n} now has a shop` },
  closeShop: { label: "Close shop", title: (n) => `Close ${n}'s shop?`, text: "Only once no order is still open. Their works leave public view and come back if the shop reopens; they are told your reason.", reason: true, danger: true, done: (n) => `${n}'s shop is closed` },
  ban: {
    label: "Suspend",
    title: (n) => `Suspend ${n}?`,
    text: "They are logged out, cannot log in, and their works, posts and reviews are hidden. Orders they have not shipped are cancelled and refunded after 5 days; refund them sooner from Orders.",
    danger: true,
    done: (n) => `${n} is suspended`,
  },
  unban: { label: "Reactivate", title: (n) => `Reactivate ${n}?`, text: "They can log in again and their works return to the collection.", done: (n) => `${n} is active again` },
};

function request(user: AdminUser, action: Action, reason?: string) {
  if (action === "verify" || action === "unverify") return sendJson(`/users/${user._id}/artist`, "PATCH", { verified: action === "verify", ...(reason ? { reason } : {}) });
  if (action === "openShop") return sendJson(`/users/${user._id}/promote`, "PATCH");
  if (action === "closeShop") return sendJson(`/users/${user._id}/shop`, "PATCH", { reason });
  return sendJson(`/users/${user._id}/ban`, "PATCH", { isBanned: action === "ban" });
}

const day = (value: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric" }).format(new Date(value));

// what the person is on Khayal: a studio, a shop, a verified artist, an artist, or an explorer
function roleBadge(user: AdminUser) {
  if (user.role === "admin") return <StatusBadge tone="info">Admin</StatusBadge>;
  if (user.kind === "studio") return <StatusBadge tone="info">Studio</StatusBadge>;
  if (hasShop(user)) return <StatusBadge tone="success">Shop</StatusBadge>;
  if (user.sellerStatus === "pending") return <StatusBadge tone="warning">Shop, waiting</StatusBadge>;
  if (user.verifyPending) return <StatusBadge tone="warning">Verification, waiting</StatusBadge>;
  if (user.artistVerified) return <StatusBadge tone="success">Verified artist</StatusBadge>;
  if (user.makesArt) return <StatusBadge tone="muted">Artist</StatusBadge>;
  return <StatusBadge tone="muted">Explorer</StatusBadge>;
}

function ActionButtons({ user, onPick, size = "sm" }: { user: AdminUser; onPick: (pending: Pending) => void; size?: "sm" | "md" }) {
  return (
    <>
      {actionsFor(user).map((action) => (
        <button
          key={action}
          type="button"
          onClick={() => onPick({ user, action })}
          className={`rounded-full border ${size === "sm" ? "px-3 py-1" : "px-4 py-2 text-sm"} ${ACTION[action].danger ? "border-destructive/40 text-destructive hover:bg-destructive/10" : "hover:bg-soft"}`}
        >
          {ACTION[action].label}
        </button>
      ))}
    </>
  );
}

type Group = "explorer" | "artist" | "shop" | "studio" | "admin";

export default function UsersTable({ fixedGroup }: { fixedGroup?: Group }) {
  // a search can arrive in the address (from Ctrl+K), and the box starts with it
  const initial = useSearchParams().get("search") ?? "";
  const [search, setSearch] = useState(initial);
  const [query, setQuery] = useState(initial);
  const later = useDebounced();
  const [group, setGroup] = useState<string>(fixedGroup ?? "");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<"newest" | "oldest" | "name" | "name-desc">("newest");
  const [openId, setOpenId] = useState<string | null>(null);
  const params = new URLSearchParams({ page: String(page), limit: "12", sort, ...(query ? { search: query } : {}), ...(group ? { group } : {}) });
  const { data, error, reload } = useApiData<Page<AdminUser>>(`/users?${params}`);
  const [pending, setPending] = useState<Pending | null>(null);
  const details = useApiData<AdminUser & { phone?: string | null; address?: string | null; bio?: string | null; listingCount: number; openReports?: number; orders: { _id: string; amount: number; status: string; createdAt: string; listing?: { title: string } }[] }>(
    openId ? `/users/${openId}` : null,
  );
  const exportRows = () =>
    data &&
    downloadCsv(
      `khayal-users-page-${page}.csv`,
      ["Name", "Studio", "Email", "Role", "City", "Joined", "Suspended"],
      data.items.map((u) => [u.name, u.businessName ?? "", u.email, u.role ?? "user", u.city ?? "", u.createdAt.slice(0, 10), u.isBanned ? "yes" : "no"]),
    );

  const confirm = async (reason?: string) => {
    if (!pending) return;
    const { user, action } = pending;
    try {
      await request(user, action, reason);
      toast.success(ACTION[action].done(user.businessName ?? user.name));
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-3">
        <form
          role="search"
          className="relative"
          onSubmit={(event) => {
            event.preventDefault();
            setQuery(search.trim());
            setPage(1);
          }}
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              const value = event.target.value;
              setSearch(value);
              later(() => {
                setQuery(value.trim());
                setPage(1);
              });
            }}
            placeholder="Search by name, email or studio"
            aria-label="Search people"
            className="h-11 w-72 max-w-full rounded-full border bg-card pl-10 pr-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </form>
        {!fixedGroup && (
          <select
            value={group}
            onChange={(event) => {
              setGroup(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by role"
            className="h-11 rounded-full border bg-card px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Everyone</option>
            <option value="explorer">Explorers</option>
            <option value="artist">Artists</option>
            <option value="shop">Shops</option>
            <option value="studio">Studios</option>
            <option value="admin">Admins</option>
          </select>
        )}
      </div>

      {error ? (
        <p className="text-destructive">{error}</p>
      ) : !data ? (
        <div className="h-64 animate-pulse bg-soft" />
      ) : data.items.length === 0 ? (
        <EmptyState icon={Users} title="No one found" text="Try another name or email." />
      ) : (
        <>
        <TableToolbar page={data.meta.page} limit={data.meta.limit} total={data.meta.total} noun="people" onExport={exportRows} />
        {/* on a phone each person is a card: who, their role and account state, and the details a tap away */}
        <ul className="flex flex-col divide-y border bg-card lg:hidden">
          {data.items.map((user) => (
            <li key={user._id}>
              <button type="button" onClick={() => setOpenId(user._id)} className="flex w-full items-center gap-3 p-3 text-left hover:bg-soft/60">
                <Avatar className="size-10">
                  {user.image && <AvatarImage src={user.image} alt="" />}
                  <AvatarFallback className="bg-soft text-xs font-semibold">{initials(user.name)}</AvatarFallback>
                </Avatar>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate font-medium">{user.businessName ?? user.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                  <span className="flex flex-wrap items-center gap-1.5">
                    {roleBadge(user)}
                    {user.isBanned ? <StatusBadge tone="danger">Suspended</StatusBadge> : null}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="scroll-shade-x hidden overflow-x-auto border bg-card lg:block">
          <table className="w-full min-w-[760px] text-left text-[15px] [&_tr>*:first-child]:sticky [&_tr>*:first-child]:left-0 [&_tr>*:first-child]:z-10 [&_tr>*:first-child]:bg-card">
            <thead className="border-b text-sm text-muted-foreground">
              <tr>
                <SortHeader label="Person" active={sort.startsWith("name")} direction={sort === "name-desc" ? "desc" : "asc"} onSort={() => { setSort(sort === "name" ? "name-desc" : "name"); setPage(1); }} />
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">City</th>
                <SortHeader label="Joined" active={!sort.startsWith("name")} direction={sort === "oldest" ? "asc" : "desc"} onSort={() => { setSort(sort === "newest" ? "oldest" : "newest"); setPage(1); }} />
                <th className="px-4 py-3 font-medium">Account</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.items.map((user) => (
                <tr key={user._id} {...rowProps(() => setOpenId(user._id))}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-9">
                        {user.image && <AvatarImage src={user.image} alt="" />}
                        <AvatarFallback className="bg-soft text-xs font-semibold">{initials(user.name)}</AvatarFallback>
                      </Avatar>
                      <span className="min-w-0 max-w-[18rem]">
                        <span className="block truncate font-medium">{user.businessName ?? user.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{user.businessName ? `${user.name} · ${user.email}` : user.email}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">{roleBadge(user)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{user.city ?? "Not set"}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{day(user.createdAt)}</td>
                  <td className="px-4 py-3">{user.isBanned ? <StatusBadge tone="danger">Suspended</StatusBadge> : <StatusBadge tone="success">Active</StatusBadge>}</td>
                  <td className="px-4 py-3 text-right">
                    {/* one menu per row, so the column stays narrow on laptops and phones */}
                    <DropdownMenu>
                      <DropdownMenuTrigger className="inline-flex size-9 items-center justify-center rounded-full border hover:bg-soft" aria-label={`Actions for ${user.businessName ?? user.name}`}>
                        <MoreHorizontal className="size-4" aria-hidden />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="min-w-48">
                        <DropdownMenuItem onSelect={() => setOpenId(user._id)}>Open details</DropdownMenuItem>
                        {user.role === "seller" && user.sellerStatus === "approved" && (
                          <DropdownMenuItem asChild>
                            <Link href={`/artists/${user._id}`}>Open their shop page</Link>
                          </DropdownMenuItem>
                        )}
                        {actionsFor(user).length > 0 && <DropdownMenuSeparator />}
                        {actionsFor(user).map((action) => (
                          <DropdownMenuItem key={action} onSelect={() => setPending({ user, action })} className={ACTION[action].danger ? "text-destructive focus:text-destructive" : undefined}>
                            {ACTION[action].label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
      {data && <Pagination page={data.meta.page} pages={data.meta.totalPages} onChange={setPage} />}


      <DetailSheet
        open={Boolean(openId)}
        onOpenChange={(next) => !next && setOpenId(null)}
        title={details.data ? details.data.businessName ?? details.data.name : "Loading..."}
        description={details.data ? (details.data.businessName ? `${details.data.name} · ${details.data.email}` : details.data.email) : undefined}
      >
        {!details.data ? (
          <div className="h-40 animate-pulse bg-soft" />
        ) : (
          <>
            <div className="flex items-center gap-4">
              <Avatar className="size-16">
                {details.data.image && <AvatarImage src={details.data.image} alt="" />}
                <AvatarFallback className="bg-soft text-lg font-semibold">{initials(details.data.name)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-wrap gap-2">
                {roleBadge(details.data)}
                {details.data.isBanned ? <StatusBadge tone="danger">Suspended</StatusBadge> : <StatusBadge tone="success">Active</StatusBadge>}
              </div>
            </div>
            <DetailList
              rows={[
                ["Joined", day(details.data.createdAt)],
                ["City", details.data.city ?? "Not set"],
                ["Phone", details.data.phone ?? "Not set"],
                ["Address", details.data.address ?? "Not set"],
                ["Works offered", String(details.data.listingCount)],
                ["Orders placed", String(details.data.orders.length)],
              ]}
            />
            {details.data.openReports ? (
              <p className="border border-destructive/40 bg-destructive/5 p-3 text-sm">
                {details.data.openReports === 1 ? "1 report about this person is still open." : `${details.data.openReports} reports about this person are still open.`}{" "}
                <Link href="/dashboard/admin/reports" className="font-semibold text-primary underline-offset-4 hover:underline">
                  Read them first
                </Link>{" "}
                before verifying, opening a shop or suspending.
              </p>
            ) : null}
            {details.data.bio && <p className="text-sm leading-relaxed text-muted-foreground">{details.data.bio}</p>}
            <div>
              <p className="mb-2 text-sm font-semibold">Recent orders</p>
              {details.data.orders.length === 0 ? (
                <p className="text-sm text-muted-foreground">No orders yet.</p>
              ) : (
                <ul className="divide-y border-y text-sm">
                  {details.data.orders.map((order) => (
                    <li key={order._id} className="flex justify-between gap-3 py-2">
                      <span className="truncate">{order.listing?.title ?? "A work"}</span>
                      <span className="shrink-0 text-muted-foreground">
                        {taka(order.amount)} · {order.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {details.data.kind === "studio" && <StudioHandOver studioId={details.data._id} onDone={() => details.reload()} />}
            <div className="flex flex-wrap gap-2">
              {details.data.role === "seller" && details.data.sellerStatus === "approved" && (
                <Link href={`/artists/${details.data._id}`} className="rounded-full border px-4 py-2 text-sm hover:bg-soft">
                  Open studio page
                </Link>
              )}
              <ActionButtons
                user={details.data}
                size="md"
                onPick={(next) => {
                  setPending(next);
                  setOpenId(null);
                }}
              />
            </div>
          </>
        )}
      </DetailSheet>

      {/* actions that tell the person why ask for a reason first; the rest only ask to confirm */}
      <ReasonDialog
        open={Boolean(pending && ACTION[pending.action].reason)}
        title={pending ? ACTION[pending.action].title(pending.user.businessName ?? pending.user.name) : ""}
        description={pending ? ACTION[pending.action].text : ""}
        confirmLabel={pending ? ACTION[pending.action].label : "Confirm"}
        onClose={() => setPending(null)}
        onConfirm={(reason) => confirm(reason)}
      />
      <AlertDialog open={Boolean(pending && !ACTION[pending.action].reason)} onOpenChange={(open) => !open && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{pending ? ACTION[pending.action].title(pending.user.businessName ?? pending.user.name) : ""}</AlertDialogTitle>
            <AlertDialogDescription>{pending ? ACTION[pending.action].text : ""}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => confirm()} className={pending && ACTION[pending.action].danger ? "bg-destructive text-white hover:bg-destructive/90" : undefined}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
