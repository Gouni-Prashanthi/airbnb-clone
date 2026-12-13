import React, { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useParams
} from "react-router-dom";

import Login from "./components/Login";
import Signup from "./components/Signup";
import AdminDashboard from "./AdminDashboard";
import "./App.css";
import PropertyMap from "./PropertyMap";
import HostDashboard from "./HostDashboard";

function Home() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [location, setLocation] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [searchClicked, setSearchClicked] = useState(false);

  const properties = [
    {
      id: "villa",
      name: "Luxury Villa",
      location: "Hyderabad, India",
      price: 4500,
      rating: 4.9,
      image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600"
    },
    {
      id: "house",
      name: "Modern House",
      location: "Bangalore, India",
      price: 3200,
      rating: 4.8,
      image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600"
    },
    {
      id: "home",
      name: "Beautiful Home",
      location: "Goa, India",
      price: 5000,
      rating: 4.9,
      image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=600"
    }
  ];

  const filteredProperties = properties.filter((property) => {
    const matchesLocation =
      property.location.toLowerCase().includes(location.toLowerCase());

    const matchesMin =
      minPrice === "" || property.price >= Number(minPrice);

    const matchesMax =
      maxPrice === "" || property.price <= Number(maxPrice);

    return matchesLocation && matchesMin && matchesMax;
  });

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <div>
      <nav className="navbar">
        <h2 className="logo">Airbnb Clone</h2>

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
              <Link to="/host">Host Dashboard</Link>
              <Link to="/admin">Admin</Link>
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
          <p>
            Found {filteredProperties.length} properties
          </p>
        )}

        <div className="cards">
          {filteredProperties.map((property) => (
            <div className="card" key={property.id}>
              <img src={property.image} alt={property.name} />

              <h3>{property.name}</h3>
              <p>📍 {property.location}</p>
              <p>⭐ {property.rating}</p>
              <h4>₹{property.price} / night</h4>

              <Link to={`/property/${property.id}`}>
                <button>View Details</button>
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

function PropertyDetails() {
  const { id } = useParams();

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  const properties = {
    villa: {
      name: "Luxury Villa",
      location: "Hyderabad, India",
      price: 4500,
      rating: 4.9,
      image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900",
      description: "Enjoy a beautiful luxury villa with comfortable rooms, a swimming pool and a relaxing atmosphere."
    },
    house: {
      name: "Modern House",
      location: "Bangalore, India",
      price: 3200,
      rating: 4.8,
      image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900",
      description: "Stay in a modern house with stylish interiors and a peaceful environment."
    },
    home: {
      name: "Beautiful Home",
      location: "Goa, India",
      price: 5000,
      rating: 4.9,
      image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=900",
      description: "Enjoy a beautiful holiday home in Goa with comfortable accommodation."
    }
  };

  const property = properties[id];

  const fetchReviews = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/reviews/${encodeURIComponent(property.name)}`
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
  }, [id]);

  if (!property) {
    return <h2>Property not found</h2>;
  }

  const today = new Date().toISOString().split("T")[0];

  const nights = checkIn && checkOut
    ? Math.round(
        (Date.parse(checkOut) - Date.parse(checkIn)) / 86400000
      )
    : 0;

  const totalPrice = nights > 0 ? nights * property.price : 0;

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

      const response = await fetch(
        "http://localhost:5000/api/bookings/create",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            propertyName: property.name,
            location: property.location,
            checkIn,
            checkOut,
            guests: Number(guests),
            totalPrice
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
        "http://localhost:5000/api/reviews/add",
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
    <div className="property-details">
      <h1>{property.name}</h1>

      <img
        src={property.image}
        alt={property.name}
        style={{
          width: "100%",
          maxWidth: "800px",
          borderRadius: "12px"
        }}
      />

      <h3>📍 {property.location}</h3>
      <p>⭐ {property.rating}</p>
      <p>{property.description}</p>
      <h2>₹{property.price} / night</h2>

      <div className="booking-form">
        <h2>Book Your Stay</h2>

        <label>Check-in Date</label>
        <input
          type="date"
          min={today}
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
        />

        <label>Check-out Date</label>
        <input
          type="date"
          min={checkIn || today}
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
        />

        <label>Number of Guests</label>
        <input
          type="number"
          min="1"
          max="10"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
        />

        {nights > 0 && (
          <div>
            <h3>{nights} Nights</h3>
            <h2>Total Price: ₹{totalPrice}</h2>
          </div>
        )}

        <button
          onClick={handleBooking}
          disabled={bookingLoading}
        >
          {bookingLoading ? "Saving Booking..." : "Book Now"}
        </button>
      </div>

      <div className="reviews-section">
        <h2>Customer Reviews ⭐</h2>

        <h3>
          Average Rating: ⭐ {averageRating} / 5
        </h3>

        <p>{reviews.length} Reviews</p>

        <h3>Write Your Review</h3>

        <label>Select Rating</label>

        <select
          value={reviewRating}
          onChange={(e) => setReviewRating(Number(e.target.value))}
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
          rows="4"
        />

        <button
          onClick={handleReview}
          disabled={reviewLoading}
        >
          {reviewLoading ? "Submitting..." : "Submit Review"}
        </button>

        <h3>All Reviews</h3>

        {reviews.length === 0 ? (
          <p>No reviews yet. Be the first to review!</p>
        ) : (
          reviews.map((review) => (
            <div key={review._id} className="review-card">
              <h4>{review.userId?.name || "Guest"}</h4>
              <p>{"⭐".repeat(review.rating)}</p>
              <p>{review.comment}</p>
            </div>
          ))
        )}
      </div>

      <br />
      <Link to="/">Back to Home</Link>
    </div>
  );
}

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
          "http://localhost:5000/api/bookings/my-bookings",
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
    <div style={{ padding: "30px" }}>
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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/property/:id" element={<PropertyDetails />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/host" element={<HostDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;