import { MockWindow } from "./MockWindow";

export function EnquiryMock() {
  return (
    <div className="mock mock-enquiry" aria-hidden="true">
      <MockWindow app="Enquiries">
        <div className="listing">
          <svg className="listing-art" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M6 42V18l12-8v32M18 42V6l24 10v26M4 42h40M24 16h4M24 24h4M24 32h4M34 22h4M34 30h4M10 24h4M10 32h4" />
          </svg>
          <span className="listing-text">
            <span className="listing-title">3 BHK, Beltola, Guwahati</span>
            <span className="listing-sub">Rs 85 L / 3 bed / 1,350 sq ft</span>
          </span>
        </div>
        <div className="thread">
          <div className="who">
            <span className="who-name">Rahul D.</span>
            <span className="chip">Portal enquiry</span>
            <span className="who-time">Sat 10:42</span>
          </div>
          <p className="bubble bubble-in">Is this still available? Budget is Rs 80-90 L.</p>
          <p className="bubble bubble-out">
            Hi Rahul, yes it is. Viewings are open Sat 11:00 or Sun 16:00. Which suits you?
          </p>
          <div className="status">
            <span className="chip">Replied</span>
            <span className="chip chip-live">Viewing requested</span>
          </div>
        </div>
      </MockWindow>
    </div>
  );
}
