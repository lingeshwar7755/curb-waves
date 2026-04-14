import { useState } from "react";

export function WordTradeModal({ word, onClose, onBuy, onSell, isPending }) {
  const [quantity, setQuantity] = useState(1);

  if (!word) return null;

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div className="modal-card" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <button className="close-button" type="button" onClick={onClose}>
          ×
        </button>
        <h3>{word.term}</h3>
        <p className="muted">{word.definition}</p>
        <div className="price-display">{word.currentPrice} WC</div>
        <label className="field">
          <span>Quantity</span>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(event) => setQuantity(Number(event.target.value))}
          />
        </label>
        <div className="summary-card">
          <span>Total cost</span>
          <strong>{Math.max(1, quantity) * word.currentPrice} WC</strong>
        </div>
        <div className="action-row">
          <button className="primary-button" type="button" onClick={() => onBuy(quantity)} disabled={isPending}>
            Buy
          </button>
          <button className="secondary-button" type="button" onClick={() => onSell(quantity)} disabled={isPending}>
            Sell
          </button>
        </div>
      </div>
    </div>
  );
}
