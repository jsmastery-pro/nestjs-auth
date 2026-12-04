import { AccountView } from "@/components/account/account-view";

export default function AccountPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-medium text-chalk">Account</h1>
        <p className="mt-2 text-sm text-muted">Your profile and password.</p>
      </div>

      <AccountView />
    </div>
  );
}
