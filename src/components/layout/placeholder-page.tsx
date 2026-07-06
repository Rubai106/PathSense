type PlaceholderPageProps = {
  title: string;
};

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <section className="pathsense-placeholder">
      <h1>{title}</h1>
    </section>
  );
}
