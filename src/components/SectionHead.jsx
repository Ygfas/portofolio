export default function SectionHead({ n, title, note, noteBig = false }) {
  return (
    <header className="mb-12">
      <div
        className={`flex items-center justify-between gap-x-4 gap-y-2 ${noteBig ? "flex-wrap" : ""}`}
      >
        <span className="section-title shrink-0">
          <span className="section-title-n">{n}</span>
          <span className="section-title-text">{title}</span>
        </span>
        <span aria-hidden="true" className="section-accent hidden sm:block" />
        {note ? (
          noteBig ? (
            <span className="subhead shrink-0" data-reveal>
              {note}
            </span>
          ) : (
            <span className="label hidden shrink-0 md:block">{note}</span>
          )
        ) : null}
      </div>
      <div className="hairline mt-4" />
    </header>
  );
}
