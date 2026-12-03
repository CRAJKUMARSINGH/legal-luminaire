import { createRoot } from "react-dom/client";
import { configureHttp } from "@/lib/http/client";
import App from "./App";
import "./index.css";

// Forward-looking: the backend now issues an HttpOnly ll_session cookie, so a
// 401 means "sign in again". The /login route ships with the auth patch; until
// the backend enforces the session, no demo request produces a 401 (E5).
configureHttp({
  onUnauthorized: (next) => {
    window.location.assign(`/login?next=${encodeURIComponent(next)}`);
  },
});

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("[Legal Luminaire] Root element #root not found in index.html");
createRoot(rootEl).render(<App />);
