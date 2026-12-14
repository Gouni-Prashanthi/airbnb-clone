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

  const inputStyle = {
    width: "100%",
    padding: "13px",
    marginBottom: "15px",
    border: "1px solid #cccccc",
    borderRadius: "6px",
    fontSize: "16px",
    boxSizing: "border-box",
    backgroundColor: "white",
    color: "black"
  };

  return (
    <div
      style={{
        minHeight: "80vh",
        backgroundColor: "white",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "30px 15px"
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "380px",
          textAlign: "center"
        }}
      >
        <h1
          style={{
            color: "black",
            fontSize: "30px",
            marginBottom: "10px"
          }}
        >
          Welcome to Airbnb Clone
        </h1>

        <h2
          style={{
            color: "black",
            fontSize: "23px",
            marginBottom: "25px"
          }}
        >
          Create Your Account
        </h2>

        <form onSubmit={handleSignup}>
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={inputStyle}
          />

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
          />

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "13px",
              backgroundColor: "#ff385c",
              color: "white",
              border: "none",
              borderRadius: "6px",
              fontSize: "17px",
              cursor: "pointer",
              marginTop: "5px"
            }}
          >
            {loading ? "Signing Up..." : "Sign Up"}
          </button>
        </form>

        {message && (
          <p style={{ color: "green", marginTop: "15px" }}>
            {message}
          </p>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "5px",
            marginTop: "22px",
            whiteSpace: "nowrap"
          }}
        >
          <span style={{ color: "black" }}>
            Already have an account?
          </span>

          <Link
            to="/login"
            style={{
              color: "#410e66",
              textDecoration: "none",
              fontSize: "16px"
            }}
          >
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Signup;