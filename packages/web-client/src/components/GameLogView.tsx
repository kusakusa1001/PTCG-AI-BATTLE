export function GameLogView({ log }: { log: any[] }) {
  return (
    <section className="log-view">
      <h2>Game Log</h2>
      <ol>
        {[...log].reverse().slice(0, 60).map((entry) => (
          <li key={entry.stepNumber}>
            <strong>#{entry.stepNumber}</strong> {entry.publicSummary}
          </li>
        ))}
      </ol>
    </section>
  );
}
