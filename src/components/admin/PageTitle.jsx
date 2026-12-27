export default function PageTitle({ title, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <h1 className="font-display text-2xl font-extrabold tracking-[-0.02em]">{title}</h1>
      <div className="flex flex-wrap gap-3">{children}</div>
    </div>
  );
}