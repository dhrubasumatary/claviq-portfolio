import { MockWindow } from "./MockWindow";

function Ticks() {
  return (
    <svg className="ticks" viewBox="0 0 18 10" width="16" height="9" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M1 5.5 4 8.5 10 1.5M7 8.5 8.5 8.5 15 1.5" />
    </svg>
  );
}

export function ReorderMock() {
  return (
    <div className="mock mock-reorder" aria-hidden="true">
      <MockWindow app="WhatsApp">
        <div className="chat-head">
          <span className="chat-title">Order #2041</span>
          <span className="chat-sub">Cold-pressed coffee, 500 g</span>
        </div>
        <div className="thread">
          <p className="bubble bubble-out">
            Hi Meera, your coffee from 12 May should be running low. Reorder the same 500 g?
            <span className="b-time">09:10</span>
          </p>
          <div className="quick">
            <span className="q q-main">Reorder</span>
            <span className="q">Change grind</span>
            <span className="q">Not now</span>
          </div>
          <p className="bubble bubble-in">
            Yes, same again
            <span className="b-time">
              09:14 <Ticks />
            </span>
          </p>
          <p className="bubble bubble-out">
            Done. Arrives Thursday.
            <span className="b-time">09:14</span>
          </p>
        </div>
      </MockWindow>
    </div>
  );
}
