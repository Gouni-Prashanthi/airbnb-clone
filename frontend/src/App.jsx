import React, { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useParams,
  Navigate
} from "react-router-dom";

import Login from "./components/Login";
import Signup from "./components/Signup";
import "./App.css";
import PropertyMap from "./PropertyMap";
const AdminDashboard = React.lazy(() => import("./AdminDashboard"));
const HostDashboard = React.lazy(() => import("./HostDashboard"));

const API_URL = import.meta.env.VITE_API_URL;

// HOME PAGE

function Home({ theme, setTheme}) {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  console.log("Current user role:", user?.role);
  const [properties, setProperties] = useState([]);
const [propertiesLoading, setPropertiesLoading] = useState(true);
const [propertiesError, setPropertiesError] = useState("");

useEffect(() => {
  const fetchProperties = async () => {
    try {
      const response = await fetch(`${API_URL}/api/properties`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load properties");
      }

      setProperties(data);
    } catch (error) {
      setPropertiesError(error.message);
    } finally {
      setPropertiesLoading(false);
    }
  };

  fetchProperties();
}, []);

  const [location, setLocation] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [searchClicked, setSearchClicked] = useState(false);
  const [wishlist, setWishlist] = useState(
  JSON.parse(localStorage.getItem("wishlist") || "[]")
);
  const [showWishlist, setShowWishlist] = useState(false);

  const toggleWishlist = (id) => {
  const updatedWishlist = wishlist.includes(id)
    ? wishlist.filter((item) => item !== id)
    : [...wishlist, id];

  setWishlist(updatedWishlist);
  localStorage.setItem("wishlist", JSON.stringify(updatedWishlist));
};


  const filteredProperties = properties.filter((property) => {
    const matchesLocation =
      property.location.toLowerCase().includes(location.toLowerCase());

    const matchesMin =
      minPrice === "" || property.price >= Number(minPrice);

    const matchesMax =
      maxPrice === "" || property.price <= Number(maxPrice);

    return matchesLocation && matchesMin && matchesMax;
  });
  const displayedProperties = showWishlist
  ? properties.filter((property) => wishlist.includes(property._id))
  : filteredProperties;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <div>
      <nav className="navbar">
        <h2 className="logo">Airbnb Clone</h2>

        <button
  type="button"
  className="theme-toggle"
  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
>
  {theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}
</button>

        <div className="search">
          <input
            type="text"
            placeholder="Search location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />

          <input
            type="number"
            placeholder="Min price"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />

          <input
            type="number"
            placeholder="Max price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />

          <button onClick={() => setSearchClicked(true)}>
            🔍 Search
          </button>
        </div>

        <div>
          {user ? (
            <>
              <span>Welcome, {user.name}</span>
              {" | "}
              <Link to="/my-bookings">My Bookings</Link>
              {" | "}
              <button
              className="wishlist-button"
              onClick={() => setShowWishlist(!showWishlist)}
              >
              ❤️ My Wishlist
              </button>
              {" | "}
              <Link to="/profile">👤 My Profile</Link>
              {" | "}
              <span style={{ whiteSpace: "nowrap" }}>
              <Link to="/host">Host Dashboard</Link>
              {" | "}
              <Link to="/admin">Admin Dashboard</Link>
              </span>
              {" | "}
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              {" | "}
              <Link to="/signup">Sign Up</Link>
            </>
          )}
        </div>
      </nav>

      <header className="hero">
        <h1>Find your perfect stay</h1>
        <p>Discover beautiful places around the world.</p>

        <button
          className="explore"
          onClick={() => {
            setLocation("");
            setMinPrice("");
            setMaxPrice("");
            setSearchClicked(true);
          }}
        >
          Explore stays
        </button>
      </header>

      <section className="listings">
        <h2>Popular homes</h2>

        {searchClicked && (
          <p>Found {filteredProperties.length} properties</p>
        )}

        <div className="cards">
          {propertiesLoading && <p>Loading properties...</p>}

{propertiesError && <p>{propertiesError}</p>}

{!propertiesLoading && !propertiesError &&
  displayedProperties.length === 0 && (
    <p>No properties found.</p>
  )}
  {displayedProperties.map((property) => (
    <div className="card" key={property._id}>

      <img
  src={property.image || (property.name === "Luxury Villa" ? "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=75" : "")}
  alt={property.name}
  loading={property.name === "Beautiful Home" ? "eager" : "lazy"}
  fetchPriority={property.name === "Beautiful Home" ? "high" : "auto"}
  decoding="async"
/>
      
      

      <button
        type="button"
        onClick={() => toggleWishlist(property._id)}
        style={{
          background: "transparent",
          border: "none",
          cursor: "pointer",
          fontSize: "24px",
          padding: "8px"
        }}
      >
        {wishlist.includes(property._id) ? "❤️" : "🤍"}
      </button>

      <h3>{property.name}</h3>
      <p>📍 {property.location}</p>
      <p>⭐ {property.rating}</p>
      <h4>₹{property.price} / night</h4>

      <Link to={`/property/${property._id}`}>
        <button type="button">View Details</button>
      </Link>
    </div>
  ))}
</div>


        {filteredProperties.length === 0 && (
          <p>No properties found. Try different filters.</p>
        )}
      </section>

      <section className="map-section">
        <h2>Explore Property Locations</h2>
        <PropertyMap />
      </section>
    </div>
  );
}

// PROPERTY DETAILS PAGE

function PropertyDetails() {
  const { id } = useParams();

  const [property, setProperty] = useState(null);
  const [propertyLoading, setPropertyLoading] = useState(true);
  const [propertyError, setPropertyError] = useState("");

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
  const fetchProperty = async () => {
    try {
      const response = await fetch(`${API_URL}/api/properties/${id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load property");
      }

      setProperty(data);
    } catch (error) {
      setPropertyError(error.message);
    } finally {
      setPropertyLoading(false);
    }
  };

  fetchProperty();
}, [id]);

  const fetchReviews = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/reviews/${encodeURIComponent(property.name)}`
      );

      const data = await response.json();

      if (response.ok) {
        setReviews(data.reviews);
        setAverageRating(data.averageRating);
      }
    } catch (error) {
      console.log("Review fetch error:", error);
    }
  };

  useEffect(() => {
    if (property) {
      fetchReviews();
    }
  }, [property]);

  if (propertyLoading) {
  return <h2>Loading property...</h2>;
}

if (propertyError || !property) {
  return <h2>{propertyError || "Property not found"}</h2>;
}

  const today = new Date().toISOString().split("T")[0];

  const nights = checkIn && checkOut
    ? Math.round(
        (Date.parse(checkOut) - Date.parse(checkIn)) / 86400000
      )
    : 0;

  const totalPrice = nights > 0 ? nights * property.price : 0;

  const inputStyle = {
    width: "100%",
    padding: "13px",
    marginTop: "8px",
    border: "1px solid #dddddd",
    borderRadius: "8px",
    fontSize: "15px",
    boxSizing: "border-box",
    backgroundColor: "white",
    color: "#222"
  };

  const pinkButton = {
    width: "100%",
    padding: "14px",
    backgroundColor: "#ff385c",
    color: "white",
    border: "none",
    borderRadius: "9px",
    fontSize: "17px",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: "15px"
  };

  const handleBooking = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first.");
      window.location.href = "/login";
      return;
    }

    if (!checkIn || !checkOut || nights <= 0) {
      alert("Please select valid dates.");
      return;
    }

    if (Number(guests) < 1 || Number(guests) > 10) {
      alert("Please select between 1 and 10 guests.");
      return;
    }

    try {
      setBookingLoading(true);

      console.log("Booking Data:", {
        propertyId: property._id,
        checkIn,
        checkOut,
        guests: Number(guests)
      });

console.log("Property ID:", property?._id);
console.log("Check-in:", checkIn);
console.log("Check-out:", checkOut);
console.log("Guests:", guests);

      const response = await fetch(
  `${API_URL}/api/bookings/create`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      propertyId: property._id,
      checkIn,
      checkOut,
      guests: Number(guests)
    })
  }
);

const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed.");
      }

      alert("Booking saved successfully in MongoDB!");

    } catch (error) {
      alert(error.message || "Unable to save booking.");
    } finally {
      setBookingLoading(false);
    }
  };

  const handleReview = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first.");
      window.location.href = "/login";
      return;
    }

    if (!reviewComment.trim()) {
      alert("Please write your review.");
      return;
    }

    try {
      setReviewLoading(true);

      const response = await fetch(
        `${API_URL}/api/reviews/add`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            propertyName: property.name,
            rating: Number(reviewRating),
            comment: reviewComment
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Review submission failed.");
      }

      alert("Review added successfully!");

      setReviewComment("");
      setReviewRating(5);

      await fetchReviews();

    } catch (error) {
      alert(error.message);
    } finally {
      setReviewLoading(false);
    }
  };

  return (
    <div className="property-details-page">
    
      <div style={{
        maxWidth: "1000px",
        margin: "auto"
      }}>

        <Link to="/" style={{
          color: "#ff385c",
          textDecoration: "none",
          fontWeight: "bold"
        }}>
          ← Back to Home
        </Link>

        <h1 style={{
          fontSize: "32px",
          marginTop: "22px",
          marginBottom: "8px"
        }}>
          {property.name}
        </h1>

        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "15px",
          marginBottom: "20px",
          color: "#555"
        }}>
          <span>📍 {property.location}</span>
          <span>⭐ {property.rating} Guest Rating</span>
        </div>

        <img
          src={property.image || (property.name === "Luxury Villa" ? "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=75" : "")}
          alt={property.name}
          loading="lazy"
          decoding="async"
          style={{
            width: "100%",
            height: "420px",
            objectFit: "cover",
            borderRadius: "16px",
            display: "block"
          }}
        />

        <div className="property-details-card" style={{
          backgroundColor: "white",
          padding: "25px",
          borderRadius: "14px",
          marginTop: "22px",
          boxShadow: "0 2px 12px rgba(0,0,0,0.06)"
        }}>
          <h2 style={{ marginTop: 0 }}>About this stay</h2>

          <p style={{
            color: "#666",
            lineHeight: "1.7",
            fontSize: "16px"
          }}>
            {property.description}
          </p>

          <h2 style={{ color: "#ff385c" }}>
            ₹{property.price.toLocaleString("en-IN")} / night
          </h2>
        </div>

        <div className="property-details-card"  style={{
          backgroundColor: "white",
          padding: "25px",
          borderRadius: "14px",
          marginTop: "22px",
          boxShadow: "0 2px 12px rgba(0,0,0,0.06)"
        }}>
          <h2 style={{ marginTop: 0 }}>🏡 Book Your Stay</h2>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "18px"
          }}>
            <div>
              <label>Check-in Date</label>
              <input
                type="date"
                min={today}
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div>
              <label>Check-out Date</label>
              <input
                type="date"
                min={checkIn || today}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div>
              <label>Number of Guests</label>
              <input
                type="number"
                min="1"
                max="10"
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          {nights > 0 && (
            <div style={{
              backgroundColor: "#fff3f5",
              padding: "15px",
              borderRadius: "10px",
              marginTop: "20px"
            }}>
              <h3>{nights} Nights</h3>
              <h2 style={{ color: "#ff385c" }}>
                Total Price: ₹{totalPrice.toLocaleString("en-IN")}
              </h2>
            </div>
          )}

          <button
            onClick={handleBooking}
            disabled={bookingLoading}
            style={pinkButton}
          >
            {bookingLoading ? "Saving Booking..." : "Book Now"}
          </button>
        </div>

        <div className="property-details-card" style={{
          backgroundColor: "white",
          padding: "25px",
          borderRadius: "14px",
          marginTop: "22px",
          marginBottom: "30px",
          boxShadow: "0 2px 12px rgba(0,0,0,0.06)"
        }}>
          <h2 style={{ marginTop: 0 }}>⭐ Customer Reviews</h2>

          <h3>
            Average Rating: ⭐ {Number(averageRating || 0).toFixed(1)} / 5
          </h3>

          <p style={{ color: "#666" }}>
            {reviews.length} Reviews
          </p>

          <hr style={{
            border: 0,
            borderTop: "1px solid #eeeeee",
            margin: "22px 0"
          }} />

          <h3>Write Your Review</h3>

          <label>Select Rating</label>
          <select
            value={reviewRating}
            onChange={(e) => setReviewRating(Number(e.target.value))}
            style={inputStyle}
          >
            <option value="5">⭐⭐⭐⭐⭐ - Excellent</option>
            <option value="4">⭐⭐⭐⭐ - Very Good</option>
            <option value="3">⭐⭐⭐ - Good</option>
            <option value="2">⭐⭐ - Fair</option>
            <option value="1">⭐ - Poor</option>
          </select>

          <textarea
            placeholder="Write your experience..."
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            rows="5"
            style={{
              ...inputStyle,
              resize: "vertical",
              marginTop: "15px"
            }}
          />

          <button
            onClick={handleReview}
            disabled={reviewLoading}
            style={pinkButton}
          >
            {reviewLoading ? "Submitting..." : "Submit Review"}
          </button>

          <hr style={{
            border: 0,
            borderTop: "1px solid #eeeeee",
            margin: "25px 0"
          }} />

          <h3>All Reviews</h3>

          {reviews.length === 0 ? (
            <p style={{ color: "#777" }}>
              No reviews yet. Be the first to review!
            </p>
          ) : (
            reviews.map((review) => (
              <div
                key={review._id}
                style={{
                  border: "1px solid #eeeeee",
                  borderRadius: "10px",
                  padding: "15px",
                  marginTop: "12px"
                }}
              >
                <h4>{review.userId?.name || "Guest"}</h4>
                <p>{"⭐".repeat(review.rating)}</p>
                <p>{review.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// MY BOOKINGS PAGE

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please login to view your bookings.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/bookings/my-bookings`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load bookings.");
        }

        setBookings(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  return (
    <div className="my-bookings-page" style={{ padding: "30px" }}>
      <h1>My Bookings</h1>
      <Link to="/">← Back to Home</Link>

      {loading && <p>Loading your bookings...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && bookings.length === 0 && (
        <p>You have no bookings yet.</p>
      )}

      {bookings.map((booking) => (
        <div
          key={booking._id}
          className="card"
          style={{ marginTop: "20px", padding: "20px" }}
        >
          <h2>{booking.propertyName}</h2>
          <p>📍 {booking.location}</p>
          <p>Check-in: {new Date(booking.checkIn).toLocaleDateString()}</p>
          <p>Check-out: {new Date(booking.checkOut).toLocaleDateString()}</p>
          <p>Guests: {booking.guests}</p>
          <h3>Total Price: ₹{booking.totalPrice}</h3>
        </div>
      ))}
    </div>
  );
}

// USER PROFILE
function Profile() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const [editName, setEditName] = useState(false);
  const [newName, setNewName] = useState(user?.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [profilePicture, setProfilePicture] = useState(null);

  const handleProfilePictureUpload = async () => {
  if (!profilePicture) {
    alert("Please select a photo first");
    return;
  }

  const formData = new FormData();
  formData.append("profilePicture", profilePicture);

  try {
    const response = await fetch(
      `${API_URL}/api/profile-upload`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: formData
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Upload failed");
    }

    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);

    alert("Profile picture uploaded successfully!");
  } catch (error) {
    alert(error.message);
  }
};

const handleDeleteProfilePicture = async () => {
  try {
    const response = await fetch(`${API_URL}/api/profile-upload`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Delete failed");
    }

    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
    setProfilePicture(null);
    alert("Profile picture removed");
  } catch (error) {
    alert(error.message);
  }
};

  const handleSave = async () => {
    if (!newName.trim()) {
      alert("Please enter your name");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/auth/update-profile`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`
          },
          body: JSON.stringify({ name: newName.trim() })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Profile update failed");
        return;
      }

      localStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user);
      setNewName(data.user.name);
      setEditName(false);

      alert("Profile updated successfully!");
    } catch (error) {
      alert("Server connection failed");
    }
  };

  const handleChangePassword = async () => {
  if (!currentPassword || !newPassword || !confirmPassword) {
    alert("Please fill all password fields");
    return;
  }

  if (newPassword !== confirmPassword) {
    alert("New passwords do not match");
    return;
  }

  if (newPassword.length < 8) {
    alert("Password must be at least 8 characters");
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/api/auth/change-password`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "Password change failed");
      return;
    }

    alert("Password changed successfully!");

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

  } catch (error) {
    alert("Server connection failed");
  }
};

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <div className="profile-container">
      <h1>👤 My Profile</h1>
      <div className="profile-picture-section">

  <img
    src={
      user?.profilePicture
        ? `${API_URL}${user.profilePicture}`
        : "https://via.placeholder.com/150"
    }
    alt="Profile"
    loading="lazy"
    decoding="async"
    style={{
      width: "120px",
      height: "120px",
      borderRadius: "50%",
      objectFit: "cover"
    }}
  />

  <br />

  <input
    type="file"
    accept="image/*"
    onChange={(e) => setProfilePicture(e.target.files[0])}
  />

  <br />

  <button onClick={handleProfilePictureUpload}>
    Upload Profile Picture
  </button>

  {user?.profilePicture && (
  <button type="button" onClick={handleDeleteProfilePicture}>
    Delete Profile Picture
  </button>
)}

</div>

      {user ? (
        <>
          {editName ? (
            <>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Enter your name"
              />

              <button onClick={handleSave}>
                Save Changes
              </button>

              <button onClick={() => {
                setNewName(user.name);
                setEditName(false);
              }}>
                Cancel
              </button>
            </>
          ) : (
            <>
              <h3>Name: {user.name}</h3>

              <button onClick={() => setEditName(true)}>
                ✏️ Edit Profile
              </button>
            </>
          )}

          <p>Email: {user.email}</p>
          <p>Account: Active</p>
          <hr />

<h3>🔐 Change Password</h3>

<input
  type={showPassword ? "text" : "password"}
  placeholder="Current Password"
  value={currentPassword}
  onChange={(e) => setCurrentPassword(e.target.value)}
/>

<input
  type={showPassword ? "text" : "password"}
  placeholder="New Password"
  value={newPassword}
  onChange={(e) => setNewPassword(e.target.value)}
/>

<input
  type={showPassword ? "text" : "password"}
  placeholder="Confirm New Password"
  value={confirmPassword}
  onChange={(e) => setConfirmPassword(e.target.value)}
/>

<button onClick={() => setShowPassword(!showPassword)}>
  {showPassword ? "Hide Passwords" : "Show Passwords"}
</button>

<button onClick={handleChangePassword}>
  Change Password
</button>

          <button onClick={handleLogout}>
            Logout
          </button>
        </>
      ) : (
        <p>Please login to view your profile.</p>
      )}

      <p>
        <Link to="/">Back to Home</Link>
      </p>
    </div>
  );
}

// MAIN APP

function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light"
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);
  return (
    <BrowserRouter>
      <React.Suspense fallback={<p>Loading page...</p>}>
  <Routes>
    <Route path="/" element={<Home theme={theme} setTheme={setTheme} />} />
    <Route path="/login" element={<Login />} />
    <Route path="/signup" element={<Signup />} />
    <Route path="/property/:id" element={<PropertyDetails />} />
    <Route path="/my-bookings" element={<MyBookings />} />
    <Route path="/profile" element={<Profile />} />
    <Route
      path="/admin"
      element={
        JSON.parse(localStorage.getItem("user") || "null")?.role === "admin"
          ? <AdminDashboard />
          : <Navigate to="/login" />
      }
    />
    <Route path="/host" element={<HostDashboard />} />
  </Routes>
</React.Suspense>
    </BrowserRouter>
  );
}

export default App;
