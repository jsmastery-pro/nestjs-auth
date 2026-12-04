import { SignOutButton } from "@/components/account/sign-out-button";
import { Wordmark } from "@/components/ui/wordmark";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-ink">
      <header className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
        <Wordmark className="text-xs" />
        <SignOutButton />
      </header>
      <main className="flex-1 px-6 py-10">{children}</main>
    </div>
  );
}
