import { Link } from "@tanstack/react-router";

export default function StatCard({ label, value, detail, alert, ...link }) {
  const content = (
    <>
      <span className="block text-sm text-muted-foreground">{label}</span>
      <span className={`mt-1 block font-display text-2xl font-extrabold ${alert ? "text-primary" : ""}`}>
        {value}
      </span>
      {detail ? <span className="mt-1 block text-sm text-muted-foreground">{detail}</span> : null}
    </>
  );
  return link.to ? (
    <Link {...link} className="block bg-background p-5 transition-colors hover:bg-card">
      {content}
    </Link>
  ) : (
    <div className="bg-background p-5">{content}</div>
  );
}