import Link from "next/link";

export default function NotFound() {
  return (
    <div className="glass-card space-y-3 p-4">
      <h1 className="text-base font-semibold text-ink">Not found</h1>
      <p className="text-sm text-muted">We couldn’t find that page.</p>
      <Link
        href="/"
        className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-focus/15"
      >
        Back to Home
      </Link>
    </div>
  );
}
