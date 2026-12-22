"use client";

import { Crown, Plus, Search, Trash2, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Face } from "@/components/community/PostCard";
import { Panel } from "@/components/dashboard/ui";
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
import { Switch } from "@/components/ui/switch";
import { type PersonCard, personLabel } from "@/lib/community";
import {
  PERMISSION_INFO,
  refreshStudios,
  STUDIO_PERMISSIONS,
  type StudioPermission,
} from "@/lib/studio";
import { authedFetch, sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

type Role = {
  _id: string;
  name: string;
  permissions: StudioPermission[];
  showOnPage: boolean;
  members: number;
};
type Member = {
  person: PersonCard;
  roleId: string | null;
  roleName: string;
  owner: boolean;
  joinedAt: string;
  suspended?: boolean;
};
type Invite = {
  _id: string;
  person: PersonCard;
  roleId: string | null;
  roleName: string | null;
  createdAt: string;
};
type Team = {
  studio: { _id: string; name: string };
  me: { _id: string; owner: boolean; permissions: StudioPermission[] };
  ownerId: string;
  roles: Role[];
  members: Member[];
  invites: Invite[];
};

// What the person looking at the page can manage: the owner everything; someone else with the team right only roles
// whose rights they hold themselves, never their own role or the owner (the API refuses the rest).
function reachOf(team: Team) {
  const mine =
    team.members.find((m) => m.person._id === team.me._id)?.roleId ?? null;
  const within = (role: Role | undefined) =>
    team.me.owner ||
    Boolean(
      role && role.permissions.every((p) => team.me.permissions.includes(p)),
    );
  const canTeam = team.me.permissions.includes("team");
  return {
    assignable: team.roles.filter((role) => within(role)),
    manages: (member: Member) =>
      canTeam &&
      !member.owner &&
      member.person._id !== team.me._id &&
      (team.me.owner ||
        !member.roleId ||
        within(team.roles.find((r) => r._id === member.roleId))),
    edits: (role: Role) =>
      canTeam && (team.me.owner || (role._id !== mine && within(role))),
  };
}

const selectClass =
  "h-10 rounded-full border border-foreground/35 bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";
const joined = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  month: "short",
  year: "numeric",
});

async function run(
  action: () => Promise<unknown>,
  done: string,
  after: () => void,
) {
  try {
    await action();
    toast.success(done);
    after();
  } catch (error) {
    toast.error((error as Error).message);
  }
}

export default function TeamView({ studioId }: { studioId: string }) {
  const router = useRouter();
  const [team, setTeam] = useState<Team | null>(null);
  const [confirm, setConfirm] = useState<{
    title: string;
    text: string;
    label: string;
    action: () => Promise<void>;
  } | null>(null);

  const load = useCallback(() => {
    authedFetch<Team>(`/studios/${studioId}/team`)
      .then(setTeam)
      .catch((error: Error) => toast.error(error.message));
  }, [studioId]);

  useEffect(() => {
    load();
  }, [load]);

  if (!team) return <div className="h-96 animate-pulse bg-soft" />;
  const canTeam = team.me.permissions.includes("team");
  const reach = reachOf(team);
  const base = `/studios/${studioId}`;

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="flex min-w-0 flex-col gap-8">
        <Panel title={`People (${team.members.length})`}>
          <div className="p-5">
            <ul className="flex flex-col">
              {team.members.map((member) => {
                const me = member.person._id === team.me._id;
                return (
                  <li
                    key={member.person._id}
                    className="flex flex-wrap items-center gap-3 border-b py-3 last:border-0"
                  >
                    <Face
                      name={member.person.name}
                      image={member.person.image}
                      size={44}
                    />
                    {/* on a phone the name takes the row and the role controls move under it */}
                    <div className="min-w-0 flex-1 max-sm:basis-[calc(100%-3.5rem)]">
                      <p className="flex flex-wrap items-center gap-x-1.5 font-semibold sm:flex-nowrap">
                        <span className="break-words sm:truncate">{member.person.name}</span>
                        {me && (
                          <span className="text-sm font-normal text-muted-foreground">
                            (you)
                          </span>
                        )}
                        {member.owner && (
                          <Crown
                            className="size-4 text-primary"
                            aria-label="Owner"
                          />
                        )}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {personLabel(member.person)} · joined{" "}
                        {joined.format(new Date(member.joinedAt))}
                        {member.suspended && (
                          <span className="text-destructive"> · suspended</span>
                        )}
                      </p>
                    </div>
                    {!reach.manages(member) ? (
                      <span className="text-sm text-muted-foreground max-sm:ml-14">
                        {member.roleName}
                      </span>
                    ) : (
                      <select
                        aria-label={`Role for ${member.person.name}`}
                        className={cn(selectClass, "max-sm:ml-14")}
                        value={member.roleId ?? ""}
                        onChange={(event) =>
                          run(
                            () =>
                              sendJson(
                                `${base}/members/${member.person._id}`,
                                "PATCH",
                                { roleId: event.target.value || null },
                              ),
                            "Role changed",
                            load,
                          )
                        }
                      >
                        <option value="">No role</option>
                        {reach.assignable.map((role) => (
                          <option key={role._id} value={role._id}>
                            {role.name}
                          </option>
                        ))}
                      </select>
                    )}
                    {reach.manages(member) && (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${member.person.name}`}
                        onClick={() =>
                          setConfirm({
                            title: `Remove ${member.person.name}?`,
                            text: "They lose access to the studio at once. Works and posts they made for the studio stay with the studio.",
                            label: "Remove",
                            action: () =>
                              run(
                                () =>
                                  sendJson(
                                    `${base}/members/${member.person._id}`,
                                    "DELETE",
                                  ),
                                "Removed from the studio",
                                load,
                              ),
                          })
                        }
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    )}
                    {me && !member.owner && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-full"
                        onClick={() =>
                          setConfirm({
                            title: `Leave ${team.studio.name}?`,
                            text: "You will no longer see the studio's works, orders or messages. Someone in the studio can invite you again.",
                            label: "Leave",
                            action: () =>
                              run(
                                () => sendJson(`${base}/leave`, "POST"),
                                `You left ${team.studio.name}`,
                                () => {
                                  refreshStudios();
                                  router.push("/dashboard/studios");
                                },
                              ),
                          })
                        }
                      >
                        Leave
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </Panel>

        {canTeam && <InvitePanel team={team} reload={load} />}

        {team.me.owner && team.members.length > 1 && (
          <Panel title="Hand over the studio">
            <div className="p-5">
              <p className="text-sm text-muted-foreground">
                The owner is the one person accountable for the studio. You can
                hand this over to someone already in the studio; you stay on the
                team.
              </p>
              <select
                aria-label="New owner"
                className={`${selectClass} mt-3 w-full max-w-sm`}
                value=""
                onChange={(event) => {
                  const next = team.members.find(
                    (m) => m.person._id === event.target.value,
                  );
                  if (!next) return;
                  setConfirm({
                    title: `Make ${next.person.name} the owner?`,
                    text: `${next.person.name} will be able to manage everything, including the team and the studio page. You keep a role with team rights.`,
                    label: "Hand over",
                    action: () =>
                      run(
                        () =>
                          sendJson(`${base}/transfer`, "POST", {
                            userId: next.person._id,
                          }),
                        "Ownership handed over",
                        () => {
                          refreshStudios();
                          load();
                        },
                      ),
                  });
                }}
              >
                <option value="">Choose the new owner</option>
                {team.members
                  .filter((m) => !m.owner && !m.suspended)
                  .map((m) => (
                    <option key={m.person._id} value={m.person._id}>
                      {m.person.name}
                    </option>
                  ))}
              </select>
            </div>
          </Panel>
        )}
      </div>

      <RolesPanel
        team={team}
        canTeam={canTeam}
        reload={load}
        confirm={setConfirm}
      />

      <AlertDialog
        open={Boolean(confirm)}
        onOpenChange={(open) => !open && setConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirm?.title}</AlertDialogTitle>
            <AlertDialogDescription>{confirm?.text}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => confirm?.action()}>
              {confirm?.label}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function InvitePanel({ team, reload }: { team: Team; reload: () => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PersonCard[]>([]);
  const assignable = reachOf(team).assignable;
  // a new person starts with the fewest rights; giving more is a deliberate choice
  const fewest = [...assignable].sort(
    (a, b) => a.permissions.length - b.permissions.length,
  )[0];
  const [roleId, setRoleId] = useState(fewest?._id ?? "");
  const base = `/studios/${team.studio._id}`;
  const taken = new Set([
    ...team.members.map((m) => m.person._id),
    ...team.invites.map((i) => i.person._id),
  ]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const timer = setTimeout(() => {
      authedFetch<{ items: PersonCard[] }>(
        `/users/directory?type=everyone&limit=8&q=${encodeURIComponent(q)}`,
      )
        .then((data) => setResults(data.items.filter((p) => !p.isStudio)))
        .catch(() => setResults([]));
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  const shown = query.trim().length < 2 ? [] : results;

  return (
    <Panel title="Invite people">
      <div className="p-5">
        <p className="text-sm text-muted-foreground">
          Invite anyone on Khayal. They join when they accept, with the role you
          choose here.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <div className="relative min-w-56 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name or city"
              aria-label="Search people to invite"
              className="pl-9"
            />
          </div>
          <select
            aria-label="Role for the invitation"
            className={selectClass}
            value={roleId}
            onChange={(event) => setRoleId(event.target.value)}
          >
            <option value="">No role yet</option>
            {assignable.map((role) => (
              <option key={role._id} value={role._id}>
                {role.name}
              </option>
            ))}
          </select>
        </div>
        {shown.length > 0 && (
          <ul className="mt-3 flex flex-col">
            {shown.map((person) => (
              <li
                key={person._id}
                className="flex items-center gap-3 border-b py-2.5 last:border-0"
              >
                <Face name={person.name} image={person.image} size={36} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    {person.name}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {[personLabel(person), person.city]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                {taken.has(person._id) ? (
                  <span className="text-xs text-muted-foreground">
                    Already here or invited
                  </span>
                ) : (
                  <Button
                    size="sm"
                    className="rounded-full"
                    onClick={() =>
                      run(
                        () =>
                          sendJson(`${base}/invites`, "POST", {
                            userId: person._id,
                            roleId: roleId || null,
                          }),
                        `Invitation sent to ${person.name}`,
                        () => {
                          setQuery("");
                          reload();
                        },
                      )
                    }
                  >
                    <UserPlus className="size-4" aria-hidden /> Invite
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
        {team.invites.length > 0 && (
          <div className="mt-5">
            <p className="text-sm font-semibold">Waiting to accept</p>
            <ul className="mt-2 flex flex-col">
              {team.invites.map((invite) => (
                <li
                  key={invite._id}
                  className="flex items-center gap-3 border-b py-2.5 last:border-0"
                >
                  <Face
                    name={invite.person.name}
                    image={invite.person.image}
                    size={32}
                  />
                  <span className="min-w-0 flex-1 truncate text-sm">
                    {invite.person.name}{" "}
                    <span className="text-muted-foreground">
                      · {invite.roleName ?? "no role yet"}
                    </span>
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      run(
                        () =>
                          sendJson(`${base}/invites/${invite._id}`, "DELETE"),
                        "Invitation withdrawn",
                        reload,
                      )
                    }
                  >
                    Withdraw
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Panel>
  );
}

function RolesPanel({
  team,
  canTeam,
  reload,
  confirm,
}: {
  team: Team;
  canTeam: boolean;
  reload: () => void;
  confirm: (value: {
    title: string;
    text: string;
    label: string;
    action: () => Promise<void>;
  }) => void;
}) {
  const [name, setName] = useState("");
  const base = `/studios/${team.studio._id}/roles`;

  return (
    // without the team right there is nothing to change here, so the roles read as a plain list rather than locked switches
    !canTeam ? (
      <Panel title="Roles" className="self-start">
        <div className="flex flex-col gap-4 p-5">
          <p className="text-sm text-muted-foreground">
            What each role in the studio can do. The owner can always do
            everything.
          </p>
          {team.roles.map((role) => (
            <div
              key={role._id}
              className="border-b pb-3 last:border-0 last:pb-0"
            >
              <p className="flex items-baseline justify-between gap-3 font-semibold">
                {role.name}
                <span className="shrink-0 text-xs font-normal text-muted-foreground">
                  {role.members} {role.members === 1 ? "person" : "people"}
                </span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {role.permissions.length
                  ? role.permissions
                      .map((permission) => PERMISSION_INFO[permission].label)
                      .join(", ")
                  : "No rights yet"}
              </p>
            </div>
          ))}
        </div>
      </Panel>
    ) : (
      <Panel title="Roles" className="self-start">
        <div className="p-5">
          <p className="text-sm text-muted-foreground">
            Name roles the way your studio works, and choose what each can do.
            The owner can always do everything.
          </p>
          <div className="mt-4 flex flex-col gap-4">
            {team.roles.map((role) => {
              const editable = reachOf(team).edits(role);
              return (
                <div key={role._id} className="border p-4 max-sm:border-x-0 max-sm:px-0">
                  <div className="flex items-center gap-2">
                    {editable ? (
                      <Input
                        defaultValue={role.name}
                        aria-label="Role name"
                        className="h-10 font-semibold"
                        onBlur={(event) => {
                          const value = event.target.value.trim();
                          if (value && value !== role.name)
                            run(
                              () =>
                                sendJson(`${base}/${role._id}`, "PATCH", {
                                  name: value,
                                }),
                              "Role renamed",
                              reload,
                            );
                        }}
                      />
                    ) : (
                      <p className="font-semibold">{role.name}</p>
                    )}
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {role.members} {role.members === 1 ? "person" : "people"}
                    </span>
                    {editable && (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete the ${role.name} role`}
                        onClick={() =>
                          confirm({
                            title: `Delete the ${role.name} role?`,
                            text: role.members
                              ? `${role.members} ${role.members === 1 ? "person keeps" : "people keep"} their place in the studio with no role until you give them one.`
                              : "No one has this role.",
                            label: "Delete role",
                            action: () =>
                              run(
                                () => sendJson(`${base}/${role._id}`, "DELETE"),
                                "Role deleted",
                                reload,
                              ),
                          })
                        }
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                  <ul className="mt-3 flex flex-col gap-2">
                    {STUDIO_PERMISSIONS.map((permission) => {
                      const on = role.permissions.includes(permission);
                      return (
                        <li
                          key={permission}
                          className="flex items-start justify-between gap-3"
                        >
                          <span className="text-sm">
                            {PERMISSION_INFO[permission].label}
                            <span className="block text-xs text-muted-foreground">
                              {PERMISSION_INFO[permission].text}
                            </span>
                          </span>
                          <Switch
                            checked={on}
                            disabled={!editable}
                            aria-label={`${role.name}: ${PERMISSION_INFO[permission].label}`}
                            onCheckedChange={(value) =>
                              run(
                                () =>
                                  sendJson(`${base}/${role._id}`, "PATCH", {
                                    permissions: value
                                      ? [...role.permissions, permission]
                                      : role.permissions.filter(
                                          (p) => p !== permission,
                                        ),
                                  }),
                                "Role saved",
                                reload,
                              )
                            }
                          />
                        </li>
                      );
                    })}
                    <li className="flex items-start justify-between gap-3 border-t pt-2">
                      <span className="text-sm">
                        Show on the studio page
                        <span className="block text-xs text-muted-foreground">
                          List people with this role on the studio&apos;s public
                          page.
                        </span>
                      </span>
                      <Switch
                        checked={role.showOnPage}
                        disabled={!canTeam}
                        aria-label={`${role.name}: show on the studio page`}
                        onCheckedChange={(value) =>
                          run(
                            () =>
                              sendJson(`${base}/${role._id}`, "PATCH", {
                                showOnPage: value,
                              }),
                            "Role saved",
                            reload,
                          )
                        }
                      />
                    </li>
                  </ul>
                </div>
              );
            })}
          </div>
          {canTeam && (
            <form
              className="mt-4 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (name.trim().length < 2) return;
                run(
                  () =>
                    sendJson(base, "POST", {
                      name: name.trim(),
                      permissions: [],
                      showOnPage: true,
                    }),
                  "Role added",
                  () => {
                    setName("");
                    reload();
                  },
                );
              }}
            >
              <Input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="New role, e.g. Printmaker"
                aria-label="New role name"
              />
              <Button type="submit" variant="outline" className="shrink-0">
                <Plus className="size-4" aria-hidden /> Add
              </Button>
            </form>
          )}
        </div>
      </Panel>
    )
  );
}
