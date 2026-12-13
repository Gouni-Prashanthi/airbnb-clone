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

      setTimeout(() => navigate("/login"), 1500);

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
    <div style={{
      minHeight: "80vh",
      backgroundColor: "white",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "30px 15px"
    }}>
      <div style={{
        width: "100%",
        maxWidth: "380px",
        textAlign: "center",
        padding: "25px"
      }}>

        <h1 style={{
          color: "black",
          fontSize: "30px",
          marginBottom: "10px"
        }}>
          Welcome to Airbnb Clone
        </h1>

        <h2 style={{ color: "black", marginBottom: "25px" }}>
          Create Your Account
        </h2>

        <form onSubmit={handleSignup}>
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={inputStyle}
          />

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={inputStyle}
          />

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={inputStyle}
          />

          <button
            type="submit"
            disabled={loading}
            style={pinkButton}
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        {message && (
          <p style={{ color: "green", marginTop: "15px" }}>
            {message}
          </p>
        )}

        <p style={{ color: "black", marginTop: "22px" }}>
          Already have an account?
        </p>

        <Link to="/login" style={blueLink}>
          Login
        </Link>

      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "13px",
  marginBottom: "16px",
  border: "1px solid #ccc",
  borderRadius: "7px",
  fontSize: "15px"
};

const pinkButton = {
  width: "100%",
  padding: "14px",
  backgroundColor: "#ff385c",
  color: "white",
  border: "none",
  borderRadius: "7px",
  fontSize: "17px",
  cursor: "pointer"
};

const blueLink = {
  display: "inline-block",
  marginTop: "8px",
  color: "blue",
  textDecoration: "none",
  fontWeight: "bold"
};

export default Signup;