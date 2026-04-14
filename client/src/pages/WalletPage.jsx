import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { api } from "../api/client.js";
import { useAuth } from "../hooks/useAuth.jsx";

export function WalletPage() {
  const { token, setUser } = useAuth();
  const queryClient = useQueryClient();
  const [recipientEmail, setRecipientEmail] = useState("player@curbwave.com");
  const [amount, setAmount] = useState(100);
  const [message, setMessage] = useState("");

  const walletQuery = useQuery({
    queryKey: ["wallet"],
    queryFn: () => api.getWallet(token),
  });

  const transferMutation = useMutation({
    mutationFn: () => api.transfer(token, { recipientEmail, amount: Number(amount) }),
    onSuccess: (response) => {
      setUser((prev) => ({ ...prev, wordCoinsBalance: response.balance }));
      setMessage("Transfer complete.");
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
    },
    onError: (error) => setMessage(error.message),
  });

  return (
    <section className="page">
      <div className="hero-card accent-wallet">
        <p className="eyebrow">Wallet</p>
        <h2>Move WordCoins like a street treasury</h2>
        <p className="muted">Reward collaborators, settle bets, and keep the language economy circulating.</p>
      </div>

      <div className="panel">
        <h3>Balance</h3>
        <div className="balance-box">{walletQuery.data?.balance ?? 0} WC</div>
      </div>

      <div className="panel">
        <h3>Transfer Coins</h3>
        <div className="form-grid">
          <label className="field">
            <span>Recipient email</span>
            <input value={recipientEmail} onChange={(event) => setRecipientEmail(event.target.value)} />
          </label>
          <label className="field">
            <span>Amount</span>
            <input type="number" min="1" value={amount} onChange={(event) => setAmount(event.target.value)} />
          </label>
        </div>
        {message ? <p className="success-text">{message}</p> : null}
        <button className="primary-button" type="button" onClick={() => transferMutation.mutate()}>
          Send WordCoins
        </button>
      </div>

      <div className="panel">
        <h3>Recent Transactions</h3>
        <div className="list-stack">
          {walletQuery.data?.transactions.map((transaction) => (
            <div key={transaction._id} className="word-card">
              <div>
                <strong>{transaction.type.replace("_", " ")}</strong>
                <p className="muted">{new Date(transaction.createdAt).toLocaleString()}</p>
              </div>
              <span>{transaction.amount} WC</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
