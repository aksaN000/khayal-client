"use client";

import { Search, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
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
import type { Page } from "@/lib/listing";
import type { Role, SellerStatus } from "@/lib/types";
import { useApiData } from "@/lib/use-api-data";
import { sendJson } from "@/lib/use-api";
import { initials } from "@/lib/utils";

type AdminUser = {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: Role;
  sellerStatus?: SellerStatus;
  businessName?: string | null;
  city?: string | null;
  isBanned?: boolean;
  createdAt: string;
};

type Pending = { user: AdminUser; action: "ban" | "unban" | "promote" };

const day = (value: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));

function roleBadge(user: AdminUser) {
  if (user.role === "admin") return <StatusBadge tone="info">Admin</StatusBadge>;
  if (user.role === "seller") {
    return user.sellerStatus === "approved" ? <StatusBadge tone="success">Artist</StatusBadge> : <StatusBadge tone="warning">Artist, {user.sellerStatus ?? "pending"}</StatusBadge>;
  }
  return <StatusBadge tone="muted">Explorer</StatusBadge>;
}

export default function UsersTable({ fixedRole }: { fixedRole?: Role }) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<string>(fixedRole ?? "");
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ page: String(page), limit: "12", ...(query ? { search: query } : {}), ...(role ? { role } : {}) });
  const { data, error, reload } = useApiData<Page<AdminUser>>(`/users?${params}`);
  const [pending, setPending] = useState<Pending | null>(null);

  const confirm = async () => {
    if (!pending) return;
    const { user, action } = pending;
    try {
      if (action === "promote") await sendJson(`/users/${user._id}/promote`, "PATCH");
      else await sendJson(`/users/${user._id}/ban`, "PATCH", { isBanned: action === "ban" });
      toast.success(action === "promote" ? `${user.name} is now a verified artist` : action === "ban" ? `${user.name} is suspended` : `${user.name} is active again`);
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
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, email or studio"
            aria-label="Search people"
            className="h-11 w-72 max-w-full rounded-full border bg-card pl-10 pr-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </form>
        {!fixedRole && (
          <select
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by role"
            className="h-11 rounded-full border bg-card px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Everyone</option>
            <option value="user">Explorers</option>
            <option value="seller">Artists</option>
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
        <div className="overflow-x-auto border bg-card">
          <table className="w-full min-w-[760px] text-left text-[15px]">
            <thead className="border-b text-sm text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Person</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">City</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3 font-medium">Account</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.items.map((user) => (
                <tr key={user._id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-9">
                        {user.image && <AvatarImage src={user.image} alt="" />}
                        <AvatarFallback className="bg-soft text-xs font-semibold">{initials(user.name)}</AvatarFallback>
                      </Avatar>
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{user.businessName ?? user.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{user.businessName ? `${user.name} · ${user.email}` : user.email}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">{roleBadge(user)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{user.city ?? "Not set"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{day(user.createdAt)}</td>
                  <td className="px-4 py-3">{user.isBanned ? <StatusBadge tone="danger">Suspended</StatusBadge> : <StatusBadge tone="success">Active</StatusBadge>}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-2 text-sm">
                      {user.role === "seller" && user.sellerStatus === "approved" && (
                        <Link href={`/artists/${user._id}`} className="rounded-full border px-3 py-1 hover:bg-soft">
                          Studio
                        </Link>
                      )}
                      {user.role === "user" && (
                        <button type="button" onClick={() => setPending({ user, action: "promote" })} className="rounded-full border px-3 py-1 hover:bg-soft">
                          Make artist
                        </button>
                      )}
                      {user.role !== "admin" && (
                        <button
                          type="button"
                          onClick={() => setPending({ user, action: user.isBanned ? "unban" : "ban" })}
                          className={user.isBanned ? "rounded-full border px-3 py-1 hover:bg-soft" : "rounded-full border border-destructive/40 px-3 py-1 text-destructive hover:bg-destructive/10"}
                        >
                          {user.isBanned ? "Reactivate" : "Suspend"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.meta.page} pages={data.meta.totalPages} onChange={setPage} />}

      <AlertDialog open={Boolean(pending)} onOpenChange={(open) => !open && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pending?.action === "promote" ? `Make ${pending.user.name} a verified artist?` : pending?.action === "ban" ? `Suspend ${pending?.user.name}?` : `Reactivate ${pending?.user.name}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pending?.action === "promote"
                ? "They can offer works straight away, without the usual application."
                : pending?.action === "ban"
                  ? "They are logged out, cannot log in, and their works are hidden from the collection."
                  : "They can log in again and their works return to the collection."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirm} className={pending?.action === "ban" ? "bg-destructive text-white hover:bg-destructive/90" : undefined}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
