type StatPillProps = {
  label: string;
  value: string | number;
  note?: string;
};

export function StatPill({ label, value, note }: StatPillProps) {
  return (
    <div className="statPill">
      <span>{label}</span>
      <strong>{value}</strong>
      {note ? <small>{note}</small> : null}
    </div>
  );
}
