import { Bell, Gauge, History, Link2, Settings } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: Gauge },
  { href: "/dashboard/endpoints", label: "Endpoints", icon: Link2 },
  { href: "/dashboard/checks", label: "Checks", icon: History },
  { href: "/dashboard/settings", label: "Settings", icon: Settings }
];

type DashboardShellProps = {
  children: React.ReactNode;
};

export function DashboardShell({ children }: DashboardShellProps) {
  return (
    <div className="min-h-screen bg-surface">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-white lg:block">
        <div className="flex h-16 items-center border-b border-line px-6">
          <Link href="/dashboard" className="text-base font-semibold text-ink">
            API Health Analyzer
          </Link>
        </div>
        <nav className="grid gap-1 p-3">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted transition hover:bg-surface hover:text-ink"
              )}
            >
              <item.icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-line bg-white px-4 md:px-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">Operations</p>
            <h1 className="text-lg font-semibold text-ink">API Health Dashboard</h1>
          </div>
          <Button variant="secondary" size="icon" aria-label="Notifications">
            <Bell className="h-4 w-4" aria-hidden="true" />
          </Button>
        </header>

        <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 md:px-6">{children}</main>
      </div>
    </div>
  );
}
