import { ChangePasswordDialog } from "@/components/account/change-password-dialog";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { User } from "@/lib/api";
import { formatTimestamp, getInitials } from "@/lib/utils";

type ProfileCardProps = {
  user: User;
};

export function ProfileCard({ user }: ProfileCardProps) {
  return (
    <Card title="Profile">
      <div className="flex items-start gap-4">
        <span
          aria-hidden
          className="flex size-12 shrink-0 items-center justify-center rounded-full border border-line bg-surface-2 font-mono text-sm text-chalk"
        >
          {getInitials(user.name)}
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-chalk">{user.name}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="truncate font-mono text-xs text-muted">
              {user.email}
            </span>
            {user.emailVerified ? (
              <Badge variant="ok">Verified</Badge>
            ) : (
              <Badge variant="muted">Unverified</Badge>
            )}
          </div>
        </div>
      </div>

      <dl className="mt-6 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
        <div>
          <dt className="font-mono text-xs uppercase tracking-label text-muted">
            Created
          </dt>
          <dd className="mt-1 font-mono text-xs text-chalk">
            {formatTimestamp(user.createdAt)}
          </dd>
        </div>
        <div>
          <dt className="font-mono text-xs uppercase tracking-label text-muted">
            Role
          </dt>
          <dd className="mt-1 font-mono text-xs text-chalk">{user.role}</dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <ChangePasswordDialog />
      </div>
    </Card>
  );
}
