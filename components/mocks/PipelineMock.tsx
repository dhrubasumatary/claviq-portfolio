const ROWS = [
  { n: "Enquiry 01", s: "New" },
  { n: "Enquiry 02", s: "Followed up" },
  { n: "Enquiry 03", s: "Booked" },
];

export function PipelineMock() {
  return (
    <div className="mock mock-pipeline" aria-hidden="true">
      <div className="win">
        <div className="win-bar mono">Enquiries</div>
        <ul className="win-rows">
          {ROWS.map((r, i) => (
            <li key={r.n} className="row" style={{ ["--i" as string]: i }}>
              <span className="avatar" />
              <span className="row-text">
                <span className="row-name">{r.n}</span>
                <span className="bar bar-60" />
              </span>
              <span className={`chip${r.s === "Booked" ? " chip-live" : ""}`}>{r.s}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
