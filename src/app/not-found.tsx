import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page center" style={{ padding: "3rem 0" }}>
      <h1>Page not found</h1>
      <p className="lead">
        That page doesn&rsquo;t exist. If a link brought you here claiming you
        need to &ldquo;migrate now&rdquo;, treat it with suspicion.
      </p>
      <p>
        <Link className="button" href="/">
          Back to the quick check
        </Link>
      </p>
    </div>
  );
}
