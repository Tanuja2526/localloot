import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "../styles/forms.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!email || !password) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    const result = await login(email, password);
    
    if (result.success) {
      // Redirect based on user role
      const userRole = JSON.parse(localStorage.getItem("localloot_user")).role;
      if (userRole === "admin") navigate("/admin");
      else if (userRole === "owner") navigate("/owner");
      else navigate("/user");
    } else {
      setError(result.message || "Login failed");
    }
    
    setLoading(false);
  };

  return (
    <div style={{ padding: "16px" }}>
      <div className="card" style={{ maxWidth: 480, margin: "0 auto" }}>
        <h2 className="page-title">Login</h2>
        {error && <p style={{ color: "#b91c1c" }}>{error}</p>}
        <form onSubmit={onSubmit} className="form-grid">
          <label>
            Email
            <input 
              type="email"
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="your@email.com"
              required
            />
          </label>
          <label>
            Password
            <input 
              type="password"
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="Your password"
              required
            />
          </label>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
        <p className="muted">New here? <a href="/signup">Create an account</a></p>
        <p className="muted" style={{ fontSize: "0.875rem", marginTop: "8px" }}>
          Demo: admin@localloot.com / admin123
        </p>
      </div>
    </div>
  );
};

export default Login;


