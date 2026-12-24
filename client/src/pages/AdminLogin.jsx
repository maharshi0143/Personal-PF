import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, setToken } from "../api/client.js";
import MatrixButton from "../components/ui/MatrixButton.jsx";

export default function AdminLogin() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Admin Login | Maharshi Denuvakonda";
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "robots");
      document.head.appendChild(meta);
    }
    const previous = meta.getAttribute("content");
    meta.setAttribute("content", "noindex,nofollow");
    return () => {
      document.title = "Maharshi Denuvakonda | AI Engineer & Research Collaborator";
      if (previous) meta.setAttribute("content", previous);
      else meta.remove();
    };
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
        noAuth: true,
      });
      setToken(res.token);
      nav("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">
      <div className="login-card">
        <div className="brand" style={{ gap: 12 }}>
          <img className="brand-mark" src="/logo.webp" alt="Maharshi Denuvakonda logo" />
          <span className="brand-name">Portfolio Admin</span>
        </div>
        <h1>Welcome back.</h1>
        <p>Sign in to manage your portfolio content, projects, skills, and messages.</p>

        <form className="login-form" onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error ? <p className="login-error">{error}</p> : null}
          <MatrixButton type="submit" disabled={loading} style={{ justifyContent: "center", width: "100%" }}>
            {loading ? "Signing in..." : "Sign In"}
          </MatrixButton>
        </form>
      </div>
    </div>
  );
}
