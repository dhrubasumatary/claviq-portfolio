"use client";

import { show, typing, useDemo, type Beat } from "../motion/useDemo";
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

// Question arrives, the answer is typed and sent, documents are checked one by one, then routed and marked as awaiting the receipt.
const BEATS: Beat[] = [
  [350, (r) => show(r, 1)],
  [1000, (r) => show(r, 2)],
  [1500, (r) => typing(r, 3)],
  [2600, (r) => show(r, 3)],
  [3100, (r) => show(r, 4)],
  [3500, (r) => show(r, 5)],
  [3900, (r) => show(r, 6)],
  [4500, (r) => show(r, 7)],
  [5000, (r) => show(r, 8)],
];

export function ServiceDeskMock() {
  const ref = useDemo(BEATS);
  return (
    <div className="mock mock-desk" aria-hidden="true" ref={ref}>
      <MockWindow app="Service requests">
        <div className="chat-head">
          <span className="chat-title">New water connection</span>
          <span className="chat-sub">Request SR-0001</span>
        </div>
        <div className="thread">
          <div className="who" data-s="1">
            <span className="who-name">Citizen</span>
            <span className="chip">Web chat</span>
            <span className="who-time">Mon 10:05</span>
          </div>
          <p className="bubble bubble-in" data-s="2">How do I apply for a new water connection?</p>
          <p className="bubble bubble-out" data-s="3" data-ty="">You will need these three documents. Upload them here or bring them to the counter.</p>
          <ul className="docs">
            {DOCS.map((d, i) => (
              <li key={d.name} className="doc" data-s={4 + i}>
                <Tick done={d.done} />
                <span className="doc-name">{d.name}</span>
                <span className="doc-state">{d.done ? "Received" : "Missing"}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="board-foot" data-s="7">
          <span className="board-foot-k">Routed to</span>
          <span className="board-foot-v">Water connections queue</span>
          <span className="chip chip-live" data-s="8">Awaiting receipt</span>
        </div>
      </MockWindow>
    </div>
  );
}
