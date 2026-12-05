export function EnquiryMock() {
  return (
    <div className="mock mock-enquiry" aria-hidden="true">
      <div className="win enquiry-in">
        <div className="win-bar mono">Incoming</div>
        <div className="panel">
          <span className="chip">New</span>
          <p className="panel-title">Enquiry received</p>
          <span className="bar bar-80" />
          <span className="bar bar-55" />
        </div>
      </div>
      <div className="win enquiry-out">
        <div className="win-bar mono">Outgoing</div>
        <div className="panel">
          <span className="chip chip-live">Sent</span>
          <p className="panel-title">Reply sent</p>
          <span className="bar bar-70" />
        </div>
      </div>
    </div>
  );
}
