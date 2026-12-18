export type TelemetryItem = { label: string; value: string };

export function TelemetryList({ items }: { items: TelemetryItem[] }) {
  return (
    <>
      {items.map((item) => (
        <div className="pathsense-meta-row" key={item.label}>
          <span className="pathsense-meta-key">{item.label}</span>
          <span className="pathsense-meta-val">{item.value}</span>
        </div>
      ))}
    </>
  );
}
