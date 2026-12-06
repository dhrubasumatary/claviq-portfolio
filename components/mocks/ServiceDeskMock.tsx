import { MockWindow } from "./MockWindow";

const DOCS = [
  { name: "ID proof", done: true },
  { name: "Address proof", done: true },
  { name: "Property tax receipt", done: false },
];

function Tick({ done }: { done: boolean }) {
  return (
    <span className={`doc-box${done ? " doc-box-on" : ""}`} aria-hidden="true">
      {done && (
        <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M2 6.5 5 9.5 10 3" />
        </svg>
      )}
    </span>
  );
}

export function ServiceDeskMock() {
  return (
    <div className="mock mock-desk" aria-hidden="true">
      <MockWindow app="Service requests">
        <div className="chat-head">
          <span className="chat-title">New water connection</span>
          <span className="chat-sub">Request SR-0001</span>
        </div>
        <div className="thread">
          <div className="who">
            <span className="who-name">Citizen</span>
            <span className="chip">Web chat</span>
            <span className="who-time">Mon 10:05</span>
          </div>
          <p className="bubble bubble-in">How do I apply for a new water connection?</p>
          <p className="bubble bubble-out">You will need these three documents. Upload them here or bring them to the counter.</p>
          <ul className="docs">
            {DOCS.map((d) => (
              <li key={d.name} className="doc">
                <Tick done={d.done} />
                <span className="doc-name">{d.name}</span>
                <span className="doc-state">{d.done ? "Received" : "Missing"}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="board-foot">
          <span className="board-foot-k">Routed to</span>
          <span className="board-foot-v">Water connections queue</span>
          <span className="chip chip-live">Reminder set</span>
        </div>
      </MockWindow>
    </div>
  );
}
