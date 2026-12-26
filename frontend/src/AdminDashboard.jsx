import React, { useEffect, useState } from "react";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBookings: 0,
    totalRevenue: 0,
    bookings: []
  });

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");
  const API_URL = import.meta.env.VITE_API_URL;

  const fetchAdminStats = async () => {
    const response = await fetch(
      `${API_URL}/api/bookings/admin-stats`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load dashboard");
    }

    setStats(data);
  };

  const fetchUsers = async () => {
    const response = await fetch(
      `${API_URL}/api/auth/admin-users`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load users");
    }

    setUsers(data);
  };

  const loadDashboard = async () => {
    try {
      await Promise.all([
        fetchAdminStats(),
        fetchUsers()
      ]);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const deleteBooking = async (bookingId) => {
    if (!window.confirm("Delete this booking?")) return;

    try {
      const response = await fetch(
        `${API_URL}/api/bookings/delete/${bookingId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      alert("Booking deleted successfully!");
      await loadDashboard();

    } catch (err) {
      alert(err.message);
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      const response = await fetch(
      `${API_URL}/api/auth/admin-users/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      alert("User deleted successfully!");
      await loadDashboard();

    } catch (err) {
      alert(err.message);
    }
  };

  const cardStyle = {
  background: "#242424",
  color: "#ffffff",
  padding: "20px",
  borderRadius: "12px",
  minWidth: "180px",
  flex: "1",
  boxShadow: "0 2px 8px rgba(0,0,0,0.3)"
};

  const buttonStyle = {
    background: "#e53935",
    color: "white",
    padding: "10px 16px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer"
  };

  if (loading) {
    return <h2 style={{ padding: "30px" }}>Loading Dashboard...</h2>;
  }

  if (error) {
    return (
      <div style={{ padding: "30px" }}>
        <h2>Admin Dashboard</h2>
        <p style={{ color: "red" }}>{error}</p>
        <button onClick={loadDashboard}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="admin-dashboard" style={{ padding: "30px", fontFamily: "Arial" }}>

      <h1 className="admin-title">Admin Dashboard</h1>
      <h2>Welcome, Admin!</h2>

      <div style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "20px",
        marginTop: "25px"
      }}>
        <div className="admin-stat-card" style={cardStyle}>
          <h3>Total Users</h3>
          <h1>{stats.totalUsers}</h1>
        </div>

        <div className="admin-stat-card" style={cardStyle}>
          <h3>Total Bookings</h3>
          <h1>{stats.totalBookings}</h1>
        </div>

        <div className="admin-stat-card" style={cardStyle}>
          <h3>Total Revenue</h3>
          <h1>₹{stats.totalRevenue}</h1>
        </div>
      </div>

      <h2 style={{ marginTop: "35px" }}>All Booking Details</h2>

      {stats.bookings.length === 0 ? (
        <p>No bookings available.</p>
      ) : (
        stats.bookings.map((booking) => (
          <div key={booking._id} style={{
            border: "1px solid #ddd",
            padding: "18px",
            marginTop: "15px",
            borderRadius: "10px"
          }}>
            <h3>{booking.propertyName}</h3>
            <p>Location: {booking.location}</p>
            <p>Guests: {booking.guests}</p>
            <p>Total Price: ₹{booking.totalPrice}</p>
            <p>Check-in: {new Date(booking.checkIn).toLocaleDateString()}</p>
            <p>Check-out: {new Date(booking.checkOut).toLocaleDateString()}</p>

            <button
              style={buttonStyle}
              onClick={() => deleteBooking(booking._id)}
            >
              Delete Booking
            </button>
          </div>
        ))
      )}

      <h2 style={{ marginTop: "40px" }}>Manage Users</h2>

      {users.length === 0 ? (
        <p>No users registered.</p>
      ) : (
        users.map((user) => (
          <div key={user._id} style={{
            border: "1px solid #ddd",
            padding: "18px",
            marginTop: "15px",
            borderRadius: "10px"
          }}>
            <h3>{user.name}</h3>
            <p>Email: {user.email}</p>
            <p>Role: {user.role}</p>

            <button
              style={buttonStyle}
              onClick={() => deleteUser(user._id)}
            >
              Delete User
            </button>
          </div>
        ))
      )}

    </div>
  );
}

export default AdminDashboard;