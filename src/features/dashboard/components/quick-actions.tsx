type QuickActionsProps = {
  label: string;
};

export function QuickActions({ label }: QuickActionsProps) {
  return (
    <button className="pathsense-btn pathsense-btn-sm" type="button">
      {label}
    </button>
  );
}
