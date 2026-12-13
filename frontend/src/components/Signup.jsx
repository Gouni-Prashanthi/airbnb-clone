import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!name || !email || !password) {
      setMessage("Please fill in all fields.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/auth/signup`,
        { name, email, password }
      );

      setMessage(
        response.data.message ||
        "Signup successful. Your account has been created."
      );

      setName("");
      setEmail("");
      setPassword("");

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (error) {
      console.error("Signup error:", error);
      setMessage(
        error.response?.data?.message ||
        "Signup failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        .signup-container {
          min-height: 85vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 35px 15px;
          background: linear-gradient(135deg, #fff0f2, #ffe1e8, #fff5f5);
          font-family: Arial, sans-serif;
        }

        .signup-card {
          width: 100%;
          max-width: 420px;
          background: white;
          padding: 35px;
          border-radius: 20px;
          box-shadow: 0 12px 35px rgba(180, 50, 80, 0.15);
          text-align: center;
        }

        .signup-card h2 {
          color: #ff385c;
          font-size: 29px;
          margin-bottom: 10px;
        }

        .signup-subtitle {
          color: #777;
          margin-bottom: 25px;
        }

        .signup-card input {
          width: 100%;
          box-sizing: border-box;
          padding: 14px;
          margin-bottom: 17px;
          border: 1px solid #ddd;
          border-radius: 10px;
          font-size: 15px;
          outline: none;
          transition: 0.3s;
        }

        .signup-card input:focus {
          border-color: #ff385c;
          box-shadow: 0 0 6px rgba(255, 56, 92, 0.2);
        }

        .signup-card button {
          width: 100%;
          padding: 14px;
          background: linear-gradient(135deg, #ff385c, #e31c5f);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 17px;
          font-weight: bold;
          cursor: pointer;
          transition: 0.3s;
        }

        .signup-card button:hover {
          background: #d91b50;
          transform: translateY(-2px);
        }

        .signup-card button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .signup-message {
          margin-top: 18px;
          color: #198754;
          font-weight: bold;
        }

        .signup-login {
          margin-top: 22px;
          color: #666;
        }

        .signup-login a {
          color: #ff385c;
          font-weight: bold;
          text-decoration: none;
        }

        .signup-login a:hover {
          text-decoration: underline;
        }

        @media (max-width: 480px) {
          .signup-card {
            padding: 25px 20px;
          }
        }
      `}</style>

      <div className="signup-container">
        <div className="signup-card">
          <h2>Create Your Account</h2>
          <p className="signup-subtitle">
            Join us and discover beautiful places!
          </p>

          <form onSubmit={handleSignup}>
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Creating Account..." : "Sign Up"}
            </button>
          </form>

          {message && (
            <p className="signup-message">{message}</p>
          )}

          <p className="signup-login">
            Already have an account?{" "}
            <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </>
  );
}

export default Signup;