import { Initials, MockWindow } from "./MockWindow";

type State = "Due" | "Sent" | "Replied" | "Booked";

const ROWS: { name: string; what: string; when: string; via: string; state: State; flip?: State }[] = [
  { name: "Priya S.", what: "6-month hygiene recall", when: "Tue 14", via: "WhatsApp", state: "Booked" },
  { name: "Tom R.", what: "Check-up and scale", when: "Tue 14", via: "SMS", state: "Replied", flip: "Booked" },
  { name: "Anita K.", what: "Crown review", when: "Wed 15", via: "Email", state: "Sent" },
  { name: "Marcus L.", what: "6-month hygiene recall", when: "Thu 16", via: "WhatsApp", state: "Due" },
];

export function RecallMock() {
  return (
    <div className="mock mock-recall" aria-hidden="true">
      <MockWindow app="Practice recalls">
        <div className="tabs">
          <span className="tab tab-on">This week</span>
          <span className="tab">Overdue</span>
          <span className="tab">Booked</span>
        </div>
        <ul className="rows">
          {ROWS.map((r) => (
            <li key={r.name} className="r-row">
              <Initials name={r.name} />
              <span className="r-main">
                <span className="r-name">{r.name}</span>
                <span className="r-sub">{r.what}</span>
              </span>
              <span className="r-side">
                <span className={`chip${r.state === "Booked" ? " chip-live" : ""}${r.flip ? " flip" : ""}`}>
                  {r.flip ? (
                    <>
                      <span className="flip-a">{r.state}</span>
                      <span className="flip-b">{r.flip}</span>
                    </>
                  ) : (
                    r.state
                  )}
                </span>
                <span className="r-meta">
                  {r.when}
                  <span className="r-via"> / {r.via}</span>
                </span>
              </span>
            </li>
          ))}
        </ul>
        <p className="draft">
          <span className="draft-k">Draft to Tom</span>
          Hi Tom, it is time for your check-up. Tue 14 at 09:30 or Wed 15 at 16:00?
        </p>
      </MockWindow>
    </div>
  );
}
