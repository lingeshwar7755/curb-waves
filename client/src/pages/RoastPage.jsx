import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

import { api } from "../api/client.js";
import { useAuth } from "../hooks/useAuth.jsx";

export function RoastPage() {
  const { token } = useAuth();
  const [inputText, setInputText] = useState("");

  const roastMutation = useMutation({
    mutationFn: () => api.roast(token, { inputText }),
  });

  const roast = roastMutation.data?.roast;

  return (
    <section className="page">
      <div className="hero-card accent-roast">
        <p className="eyebrow">Roast My English</p>
        <h2>Drop your text. We rate it and suggest upgrades.</h2>
        <p className="muted">The roast teaches, the suggestions sharpen, and the market reacts.</p>
      </div>

      <div className="panel">
        <label className="field">
          <span>Your Text</span>
          <textarea
            rows="7"
            maxLength="280"
            value={inputText}
            onChange={(event) => setInputText(event.target.value)}
            placeholder="Type your slang sentence here..."
          />
        </label>
        <div className="action-row spread">
          <span className="muted">{inputText.length} / 280</span>
          <button
            className="primary-button danger-soft"
            type="button"
            onClick={() => roastMutation.mutate()}
            disabled={inputText.length < 4 || roastMutation.isPending}
          >
            Roast It
          </button>
        </div>
      </div>

      {roast ? (
        <div className="panel">
          <h3>Roast Score: {roast.score}</h3>
          <div className="list-stack">
            {roast.suggestions.map((suggestion, index) => (
              <div key={`${suggestion}-${index}`} className="word-card">
                <span>{suggestion}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
