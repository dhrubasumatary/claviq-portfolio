export function ReorderMock() {
  return (
    <div className="mock mock-reorder" aria-hidden="true">
      <div className="win">
        <div className="win-bar mono">Thread</div>
        <div className="thread">
          <div className="bubble bubble-out">
            <span className="bubble-t">Reorder reminder</span>
            <span className="bar bar-80" />
            <span className="bar bar-50" />
          </div>
          <div className="bubble bubble-in">
            <span className="bubble-t">Reply</span>
            <span className="bar bar-60" />
          </div>
        </div>
      </div>
    </div>
  );
}
