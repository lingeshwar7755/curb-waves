import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "../api/client.js";
import { useAuth } from "../hooks/useAuth.jsx";

export function CourtPage() {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const courtQuery = useQuery({
    queryKey: ["court-cases"],
    queryFn: () => api.getCourtCases(token),
  });

  const voteMutation = useMutation({
    mutationFn: ({ caseId, vote }) => api.vote(token, caseId, { vote }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["court-cases"] }),
  });

  return (
    <section className="page">
      <div className="hero-card accent-court">
        <p className="eyebrow">The English Court</p>
        <h2>Vote to save or kill the words on trial</h2>
        <p className="muted">When language gets messy, the community decides what survives culture week.</p>
      </div>

      <div className="list-stack">
        {courtQuery.data?.cases.map((courtCase) => (
          <div key={courtCase._id} className="panel">
            <div className="trial-header">
              <div>
                <h3>{courtCase.wordId.term}</h3>
                <p className="muted">{courtCase.wordId.definition}</p>
              </div>
              <span className={courtCase.status === "open" ? "badge badge-hot" : "badge"}>
                {courtCase.status === "open" ? "ON TRIAL" : courtCase.verdict.toUpperCase()}
              </span>
            </div>
            <div className="vote-grid">
              <div className="vote-box">
                <span>Save Votes</span>
                <strong className="gain-text">{courtCase.saveVotes}</strong>
              </div>
              <div className="vote-box">
                <span>Kill Votes</span>
                <strong className="loss-text">{courtCase.killVotes}</strong>
              </div>
            </div>
            <div className="action-row">
              <button
                className="primary-button success"
                type="button"
                disabled={courtCase.status !== "open" || voteMutation.isPending}
                onClick={() => voteMutation.mutate({ caseId: courtCase._id, vote: "save" })}
              >
                Save It
              </button>
              <button
                className="primary-button danger"
                type="button"
                disabled={courtCase.status !== "open" || voteMutation.isPending}
                onClick={() => voteMutation.mutate({ caseId: courtCase._id, vote: "kill" })}
              >
                Kill It
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
