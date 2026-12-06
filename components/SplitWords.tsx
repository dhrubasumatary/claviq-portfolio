/**
 * Splits text into per-word mask spans. Lines are separated by "\n".
 * The accessible text is the sr-only span rendered here; the visual word spans are aria-hidden.
 */
export function SplitWords({ text, start = 0, accentLine }: { text: string; start?: number; accentLine?: number }) {
  let i = start;
  return (
    <>
      <span className="sr-only">{text.replace(/\n/g, " ")}</span>
      {text.split("\n").map((line, l) => (
        <span className={l === accentLine ? "line is-accent" : "line"} key={l} aria-hidden="true">
          {line.split(" ").map((word, w) => (
            <span key={w}>
              {w > 0 ? " " : null}
              <span className="w">
                <span className="wi" style={{ ["--i" as string]: i++ }}>
                  {word}
                </span>
              </span>
            </span>
          ))}
        </span>
      ))}
    </>
  );
}
