import { MockWindow } from "./MockWindow";

const COLS = [
  {
    name: "New",
    cards: [
      { who: "Sanjay P.", what: "Term life", note: "Website form" },
      { who: "Kavya M.", what: "SIP / mutual fund", note: "Referral" },
      { who: "Ritu S.", what: "Child plan", note: "Missed call" },
    ],
  },
  {
    name: "Contacted",
    cards: [
      { who: "Arjun T.", what: "Health cover", note: "Replied 2h ago" },
      { who: "Neha B.", what: "Retirement plan", note: "Follow-up Fri" },
    ],
  },
  {
    name: "Meeting set",
    live: true,
    cards: [
      { who: "Dev R.", what: "Term life", note: "Tue 15:00" },
      { who: "Farah K.", what: "SIP review", note: "Thu 11:30" },
    ],
  },
];

export function PipelineMock() {
  return (
    <div className="mock mock-pipeline" aria-hidden="true">
      <MockWindow app="Advisor pipeline">
        <div className="board">
          {COLS.map((c) => (
            <div key={c.name} className="col">
              <p className={`col-h${c.live ? " col-h-live" : ""}`}>{c.name}</p>
              {c.cards.map((k) => (
                <div key={k.who} className={`kcard${c.live ? " kcard-live" : ""}`}>
                  <span className="kcard-who">{k.who}</span>
                  <span className="kcard-what">{k.what}</span>
                  <span className="kcard-note">{k.note}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="board-foot">
          <span className="board-foot-k">Next up</span>
          <span className="board-foot-v">Call Dev R. before Tue 15:00</span>
          <span className="chip chip-live">Reminder set</span>
        </div>
      </MockWindow>
    </div>
  );
}
