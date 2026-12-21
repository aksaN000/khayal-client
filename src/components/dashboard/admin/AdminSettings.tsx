"use client";

import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { PasswordForm } from "@/components/dashboard/SettingsView";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

// The admin's own account: a password only they know, and a way to end sessions on other devices.
export default function AdminSettings({ email }: { email: string }) {
  return (
    <section className="flex max-w-xl flex-col gap-6 rounded-2xl border bg-card p-6">
      <div>
        <h2 className="font-display text-2xl">Password</h2>
        <p className="mt-1 text-sm text-muted-foreground">Signed in as {email}. If this password was ever shared, change it here.</p>
      </div>
      <PasswordForm />
      <div className="flex flex-col gap-2 border-t pt-5">
        <p className="text-sm text-muted-foreground">Ends every session except this one, for example on a computer someone else used.</p>
        <Button
          variant="outline"
          className="w-fit rounded-full"
          onClick={async () => {
            const result = await authClient.revokeOtherSessions();
            if (result.error) toast.error(result.error.message ?? "Could not sign out other devices");
            else toast.success("Signed out on every other device");
          }}
        >
          <LogOut className="size-4" aria-hidden /> Sign out other devices
        </Button>
      </div>
    </section>
  );
}
