import type { TelemetryItem } from "@/features/live-camera/data/live-camera-data";

type TelemetryListProps = {
  items: TelemetryItem[];
};

export function TelemetryList({ items }: TelemetryListProps) {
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
