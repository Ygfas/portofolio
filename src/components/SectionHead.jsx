export default function SectionHead({ n, title, note }) {
  return (
    <header className="mb-12">
      <div className="flex items-baseline justify-between gap-6">
        <span className="label">
          <span className="text-vermilion">{n}</span> / {title}
        </span>
        {note ? <span className="label hidden md:block">{note}</span> : null}
      </div>
      <div className="hairline mt-4" />
    </header>
  );
}
