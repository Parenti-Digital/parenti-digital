import { Link } from "@tanstack/react-router";

// Each row is { id, title, detail, alert, link }, where link holds the Link props.
export default function DashboardList({ title, rows, empty }) {
  return (
    <section className="border border-border bg-card/40 p-5">
      <h2 className="font-display text-lg font-bold">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mt-3 divide-y divide-border">
          {rows.map((row) => (
            <li key={row.id}>
              <Link {...row.link} className="block py-3 text-sm hover:text-primary">
                <span className="block font-semibold">{row.title}</span>
                <span className={`mt-0.5 block ${row.alert ? "font-semibold text-primary" : "text-muted-foreground"}`}>
                  {row.detail}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}