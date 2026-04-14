import { useQuery } from "@tanstack/react-query";

import { api } from "../api/client.js";
import { useAuth } from "../hooks/useAuth.jsx";

export function ProfilePage() {
  const { token, user } = useAuth();

  const profileQuery = useQuery({
    queryKey: ["profile"],
    queryFn: () => api.getProfile(token),
  });

  const portfolioQuery = useQuery({
    queryKey: ["portfolio"],
    queryFn: () => api.getPortfolio(token),
  });

  return (
    <section className="page">
      <div className="hero-card accent-profile">
        <p className="eyebrow">Profile</p>
        <h2>{profileQuery.data?.profile.displayName || user?.displayName}</h2>
        <p className="muted">Your portfolio is your identity. Word whales are built one conviction at a time.</p>
      </div>

      <div className="panel">
        <h3>Portfolio</h3>
        <div className="list-stack">
          {portfolioQuery.data?.holdings.map((holding) => (
            <div key={holding._id} className="word-card">
              <div>
                <strong>{holding.wordId.term}</strong>
                <p className="muted">{holding.quantity} shares</p>
              </div>
              <div className="word-meta">
                <span>{holding.wordId.currentPrice} WC</span>
                <span className="muted">Avg {holding.avgBuyPrice} WC</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
