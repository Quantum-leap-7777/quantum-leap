import Link from "next/link";
import { PATHS } from "@/lib/paths";

export function PathCards() {
  return (
    <div className="card-grid path-grid">
      {PATHS.map((path) => (
        <Link
          key={path.slug}
          href={`/paths/${path.slug}/`}
          className="path-card"
        >
          <span className={`status-badge ${path.status === "live" ? "live" : "soon"}`}>
            {path.status === "live" ? "Available now" : "Coming soon"}
          </span>
          <h3>{path.title}</h3>
          <p>{path.tagline}</p>
          <span className="path-cta" aria-hidden="true">
            {path.cta} →
          </span>
        </Link>
      ))}
    </div>
  );
}
