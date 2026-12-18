"use client";

import { AccesLogs } from "@/services/admin/stats/statsApi";
import { useQuery } from "@tanstack/react-query";
import { formatDate } from "ray-date-time-format";
import { Activity, Bell, Eye, RefreshCcw } from "lucide-react";
import React from "react";

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <article className={`ad-stat-card ${tone || ""}`}>
      <div className="ad-stat-icon">
        <Icon size={20} strokeWidth={1.8} />
      </div>
      <div>
        <span>{label}</span>
        <strong>{value ?? 0}</strong>
      </div>
    </article>
  );
}

export default function Dashboard() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin-access-logs"],
    queryFn: AccesLogs,
  });

  return (
    <div className="ad-dashboard">
      <section className="ad-welcome">
        <div>
          <span className="ad-eyebrow">Live website activity</span>
          <h2>Good to see you, Administrator.</h2>
          <p>Here is a quick view of the latest activity across Moonlight.</p>
        </div>
        <button type="button" onClick={() => refetch()} disabled={isLoading}>
          <RefreshCcw size={16} />
          Refresh
        </button>
      </section>

      {error ? (
        <div className="ad-dashboard-error">
          <strong>Activity data could not be loaded.</strong>
          <span>Please check your connection and try again.</span>
          <button type="button" onClick={() => refetch()}>
            Try again
          </button>
        </div>
      ) : (
        <>
          <section className="ad-stats">
            <StatCard
              icon={Eye}
              label="Total views"
              value={isLoading ? "—" : data?.total}
              tone="blue"
            />
            <StatCard
              icon={Activity}
              label="Product activity"
              value={isLoading ? "—" : data?.ptotal}
              tone="green"
            />
            <StatCard
              icon={Bell}
              label="Notifications"
              value={isLoading ? "—" : data?.ntotal}
              tone="amber"
            />
          </section>

          <section className="ad-panel ad-recent-panel">
            <div className="ad-panel-head">
              <div>
                <h2>Recent visits</h2>
                <p>Latest browser activity recorded by the website.</p>
              </div>
              <span className="ad-live-dot">Live</span>
            </div>
            <div className="ad-table-wrap">
              <table className="ad-table">
                <thead>
                  <tr>
                    <th>Operating system</th>
                    <th>Browser</th>
                    <th>Event</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan="4" className="ad-table-state">
                        Loading recent activity…
                      </td>
                    </tr>
                  ) : data?.dt?.length ? (
                    data.dt.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <span className="ad-os-pill">{item.os || "Unknown"}</span>
                        </td>
                        <td>{item.browser || "Unknown"}</td>
                        <td>{item.event || "Visit"}</td>
                        <td>
                          {item.createdAt
                            ? formatDate(item.createdAt, "dd/mm/yyyy")
                            : "—"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="ad-table-state">
                        No recent activity has been recorded.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
