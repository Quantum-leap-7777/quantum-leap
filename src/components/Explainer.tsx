/**
 * A small expandable plain-language note for a technical term. Native
 * <details>/<summary> keeps it keyboard- and screen-reader-accessible with
 * no JavaScript, and collapsed by default so results stay uncluttered.
 */
export function Explainer({
  question,
  children,
}: {
  question: string;
  children: React.ReactNode;
}) {
  return (
    <details className="explainer">
      <summary>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9.5" />
          <path d="M9.5 9.3a2.6 2.6 0 1 1 3.4 2.5c-.7.3-.9.8-.9 1.7" />
          <path d="M12 17h.01" />
        </svg>
        {question}
      </summary>
      <div className="explainer-body">{children}</div>
    </details>
  );
}
