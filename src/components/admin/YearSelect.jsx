import { today } from "@/lib/billing";

export default function YearSelect({ value, onChange }) {
  const currentYear = Number(today().slice(0, 4));
  return (
    <select
      aria-label="Year"
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
      className="h-[40px] border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
    >
      {Array.from({ length: 7 }, (_, i) => currentYear - i).map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}