"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import "./query-manager.scss";

async function getQueries() {
  const response = await axios.get("/api/admin/global-queries");
  return response.data.data;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function QueryManager() {
  const { data = [], isLoading, error, refetch } = useQuery({
    queryKey: ["globalQueries"],
    queryFn: getQueries,
  });

  if (isLoading) {
    return <div className="qm-state">Loading queries...</div>;
  }

  if (error) {
    return (
      <div className="qm-state qm-error">
        Unable to load queries.
        <button type="button" onClick={() => refetch()}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <section className="qm-page">
      <div className="qm-heading">
        <div>
          <span className="qm-kicker">LEADS</span>
          <h2>Website Queries</h2>
          <p>Phone queries submitted through the global website popup.</p>
        </div>
        <span className="qm-count">{data.length} total</span>
      </div>

      {data.length === 0 ? (
        <div className="qm-state">No website queries yet.</div>
      ) : (
        <div className="qm-list">
          {data.map((query) => (
            <article className="qm-card" key={query._id}>
              <div className="qm-card-top">
                <div>
                  <h3>{query.name || "Website visitor"}</h3>
                  <a href={`tel:${query.phone}`}>{query.phone}</a>
                </div>
                <time dateTime={query.createdAt}>
                  {formatDate(query.createdAt)}
                </time>
              </div>

              {query.message && <p className="qm-message">{query.message}</p>}

              <div className="qm-meta">
                <span>Email: {query.emailSent ? "Sent" : "Pending"}</span>
                <span>Consent: {query.consent ? "Recorded" : "Missing"}</span>
                {query.pageUrl && (
                  <a href={query.pageUrl} target="_blank" rel="noreferrer">
                    View submitted page
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
