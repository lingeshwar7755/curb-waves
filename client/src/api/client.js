const API_URL =
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:4000" : "");

async function request(path, { method = "GET", token, body } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}

export const api = {
  signup: (body) => request("/auth/signup", { method: "POST", body }),
  login: (body) => request("/auth/login", { method: "POST", body }),
  getSession: (token) => request("/auth/me", { token }),
  getMarket: (token) => request("/market/words", { token }),
  buyWord: (token, body) => request("/market/buy", { method: "POST", token, body }),
  sellWord: (token, body) => request("/market/sell", { method: "POST", token, body }),
  getWallet: (token) => request("/wallet/balance", { token }),
  transfer: (token, body) => request("/wallet/transfer", { method: "POST", token, body }),
  getCourtCases: (token) => request("/court/cases", { token }),
  vote: (token, caseId, body) => request(`/court/cases/${caseId}/vote`, { method: "POST", token, body }),
  roast: (token, body) => request("/roast/analyze", { method: "POST", token, body }),
  getProfile: (token) => request("/profile/me", { token }),
  getPortfolio: (token) => request("/profile/portfolio", { token }),
};
