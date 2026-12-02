import { useEffect, useState } from "react";

export function CodeBlockAction({ icon, onClick, completedText, tooltip }) {
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!completed) return;
    const timeout = setTimeout(() => setCompleted(false), 2000);
    return () => clearTimeout(timeout);
  }, [completed]);

  const showCompleted = completed && !running && !hasError;
  const tooltipText = hasError
    ? "Something went wrong"
    : showCompleted && completedText
      ? completedText
      : tooltip;

  let content = <span className="material-symbols-outlined">{icon}</span>;
  if (running) content = <span className="code-action-spinner" />;
  else if (hasError)
    content = (
      <span className="material-symbols-outlined code-action-error">error</span>
    );
  else if (showCompleted && completedText)
    content = <span className="material-symbols-outlined">check</span>;

  return (
    <span
      className={`code-action-wrap${showCompleted && completedText ? " is-completed" : ""}`}
      data-tooltip={tooltipText}
    >
      <button
        type="button"
        className="code-action-btn"
        aria-label={tooltip}
        disabled={running}
        onClick={() => {
          setHasError(false);
          setRunning(true);
          onClick()
            .then(() => setCompleted(true))
            .catch(() => setHasError(true))
            .finally(() => setRunning(false));
        }}
      >
        {content}
      </button>
    </span>
  );
}
