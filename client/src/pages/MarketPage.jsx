import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { api } from "../api/client.js";
import { WordTradeModal } from "../components/WordTradeModal.jsx";
import { useAuth } from "../hooks/useAuth.jsx";

export function MarketPage() {
  const { token, setUser } = useAuth();
  const queryClient = useQueryClient();
  const [selectedWord, setSelectedWord] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const marketQuery = useQuery({
    queryKey: ["market"],
    queryFn: () => api.getMarket(token),
  });

  const tradeMutation = useMutation({
    mutationFn: async ({ type, wordId, quantity }) =>
      type === "buy" ? api.buyWord(token, { wordId, quantity }) : api.sellWord(token, { wordId, quantity }),
    onSuccess: (response, variables) => {
      setUser((prev) => ({ ...prev, wordCoinsBalance: response.user.wordCoinsBalance }));
      setMessage(`${variables.type === "buy" ? "Bought" : "Sold"} ${variables.quantity} share(s) of ${response.word.term}.`);
      queryClient.invalidateQueries({ queryKey: ["market"] });
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      setSelectedWord(response.word);
    },
    onError: (error) => setMessage(error.message),
  });

  const filteredWords =
    marketQuery.data?.words.filter((word) => word.term.toLowerCase().includes(search.toLowerCase())) || [];

  return (
    <section className="page">
      <div className="hero-card">
        <p className="eyebrow">Slang Tides</p>
        <h2>Trade the living language market</h2>
        <p className="muted">Every buy, sell, roast, and verdict pushes the culture board forward.</p>
      </div>

      <div className="panel">
        <h3>Top Gainers</h3>
        <div className="gainer-grid">
          {marketQuery.data?.topGainers.map((word) => (
            <button key={word._id} className="word-card compact" type="button" onClick={() => setSelectedWord(word)}>
              <strong>{word.term}</strong>
              <span>{word.currentPrice} WC</span>
              <span className="gain-text">+{word.priceChange24h}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="panel">
        <input
          className="search-input"
          placeholder="Search words..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="panel">
        <div className="section-heading">
          <h3>All Words</h3>
          {message ? <p className="success-text">{message}</p> : null}
        </div>
        {marketQuery.isLoading ? <p className="muted">Loading the market...</p> : null}
        <div className="list-stack">
          {filteredWords.map((word) => (
            <button key={word._id} className="word-card" type="button" onClick={() => setSelectedWord(word)}>
              <div>
                <strong>{word.term}</strong>
                <p className="muted">{word.definition}</p>
              </div>
              <div className="word-meta">
                <span>{word.currentPrice} WC</span>
                <span className={word.priceChange24h >= 0 ? "gain-text" : "loss-text"}>
                  {word.priceChange24h >= 0 ? "+" : ""}
                  {word.priceChange24h}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <WordTradeModal
        word={selectedWord}
        onClose={() => setSelectedWord(null)}
        onBuy={(quantity) => tradeMutation.mutate({ type: "buy", wordId: selectedWord._id, quantity })}
        onSell={(quantity) => tradeMutation.mutate({ type: "sell", wordId: selectedWord._id, quantity })}
        isPending={tradeMutation.isPending}
      />
    </section>
  );
}
