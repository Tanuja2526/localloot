import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "../styles/forms.css";

const Signup = () => {
  const [role, setRole] = useState("user");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const navigate = useNavigate();
  const { register } = useAuth();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Validation
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all required fields");
      setLoading(false);
      return;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    const result = await register({
      name,
      email,
      password,
      role,
      phone: phone || undefined
    });
    
    if (result.success) {
      // Redirect based on user role
      const userRole = JSON.parse(localStorage.getItem("localloot_user")).role;
      if (userRole === "admin") navigate("/admin");
      else if (userRole === "owner") navigate("/owner");
      else navigate("/user");
    } else {
      setError(result.message || "Registration failed");
    }
    
    setLoading(false);
  };

  return (
    <div style={{ padding: "16px" }}>
      <div className="card" style={{ maxWidth: 520, margin: "0 auto" }}>
        <h2 className="page-title">Sign Up</h2>
        {error && <p style={{ color: "#b91c1c" }}>{error}</p>}
        <form onSubmit={onSubmit} className="form-grid">
          <label>
            Name *
            <input 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="Your name"
              required
            />
          </label>
          <label>
            Email *
            <input 
              type="email"
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="you@example.com"
              required
            />
          </label>
          <label>
            Password *
            <input 
              type="password"
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="At least 6 characters"
              required
            />
          </label>
          <label>
            Confirm Password *
            <input 
              type="password"
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)} 
              placeholder="Confirm your password"
              required
            />
          </label>
          <label>
            Phone
            <input 
              type="tel"
              value={phone} 
              onChange={(e) => setPhone(e.target.value)} 
              placeholder="Your phone number (optional)"
            />
          </label>
          <label>
            Role
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="user">User</option>
              <option value="owner">Shop Owner</option>
            </select>
          </label>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>
        <p className="muted">Already have an account? <a href="/login">Login</a></p>
      </div>
    </div>
  );
};

export default Signup;


