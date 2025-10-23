import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Design/Login.css"; 

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = { email, password };
    try {
      const response = await fetch("http://localhost:8080/User/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error("Username or password is error");
      }
      const result = await response.json();

      setEmail("");
      setPassword("");

      navigate("/startPage");
    } catch (error: any) {
      alert(error.message || "Something went wrong!");
    }
  };

  return (
    <div className="login-page">
      <div className="login-box">
        <div className="login-title">
          <p>Election Seat Allocation</p>
        </div>
        <div className="login-subtitle">
          <p>Welcome Back!</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label>User Name</label>
            <input
              type="text"
              placeholder="Enter username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="•••••••••"
              onChange={(e) => setPassword(e.target.value)}
              value={password}
            />
          </div>

          <div className="forgot-password">
            <a href="./forgotPassword">Forgot Password</a>
          </div>

          <button type="submit" className="login-btn">
            Login
          </button>
        </form>

        <div className="signup-link">
          <span>Don't have an account? </span>
          <a href="/signup">Sign Up</a>
        </div>
      </div>
    </div>
  );
};

export default Login;
