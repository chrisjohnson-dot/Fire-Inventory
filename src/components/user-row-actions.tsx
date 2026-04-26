"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MoreHorizontal } from "lucide-react";
import { toggleUserActive, resetUserPassword } from "@/app/actions/users";
import { toast } from "sonner";

export function UserRowActions({
  user,
}: {
  user: { id: string; name: string; active: boolean };
}) {
  const [pwdOpen, setPwdOpen] = useState(false);
  const [pwd, setPwd] = useState("");
  const [pending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      try {
        await toggleUserActive(user.id);
        toast.success(user.active ? "User disabled" : "User enabled");
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed");
      }
    });
  }

  function reset(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await resetUserPassword(user.id, pwd);
        toast.success(`Password reset for ${user.name}`);
        setPwd("");
        setPwdOpen(false);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed");
      }
    });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" />}>
          <MoreHorizontal className="h-4 w-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setPwdOpen(true)}>
            Reset password
          </DropdownMenuItem>
          <DropdownMenuItem onClick={toggle} disabled={pending}>
            {user.active ? "Disable account" : "Enable account"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={pwdOpen} onOpenChange={setPwdOpen}>
        <DialogContent>
          <form onSubmit={reset} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Reset password — {user.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="newpwd">New password</Label>
              <Input
                id="newpwd"
                type="text"
                minLength={6}
                required
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setPwdOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Resetting..." : "Reset"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
