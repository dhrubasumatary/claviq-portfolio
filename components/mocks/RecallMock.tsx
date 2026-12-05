const ROWS = ["Contact 01", "Contact 02", "Contact 03", "Contact 04"];

export function RecallMock() {
  return (
    <div className="mock mock-recall" aria-hidden="true">
      <div className="win">
        <div className="win-bar mono">Recall due</div>
        <ul className="win-rows">
          {ROWS.map((r, i) => (
            <li key={r} className="row" style={{ ["--i" as string]: i }}>
              <span className="avatar" />
              <span className="row-text">
                <span className="row-name">{r}</span>
                <span className="row-sub">Due this week</span>
              </span>
              <span className="chip swap">
                <span className="swap-a">Due</span>
                <span className="swap-b">Sent</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
