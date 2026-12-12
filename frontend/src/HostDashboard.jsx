import React, { useState, useEffect } from "react";

function HostDashboard() {
  const [properties, setProperties] = useState([]);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  const fetchProperties = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/host/my-properties",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (response.ok) {
        setProperties(data);
      } else {
        alert(data.message || "Unable to load properties.");
      }
    } catch (error) {
      alert("Unable to connect to server.");
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleAddProperty = async (e) => {
    e.preventDefault();

    if (!token) {
      alert("Please login first.");
      window.location.href = "/login";
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/host/add",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name,
            location,
            price: Number(price),
            description,
            image
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add property.");
      }

      alert("Property added successfully!");

      setName("");
      setLocation("");
      setPrice("");
      setDescription("");
      setImage("");

      fetchProperties();

    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this property?")) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/host/delete/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed.");
      }

      alert("Property deleted successfully!");
      fetchProperties();

    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="host-dashboard">
      <h1>Host Dashboard</h1>
      <p>Manage your properties and listings.</p>

      <div className="host-form">
        <h2>Add New Property</h2>

        <form onSubmit={handleAddProperty}>
          <input
            type="text"
            placeholder="Property Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
          />

          <input
            type="number"
            placeholder="Price per night"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            min="1"
            required
          />

          <textarea
            placeholder="Property Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <input
            type="url"
            placeholder="Property Image URL (optional)"
            value={image}
            onChange={(e) => setImage(e.target.value)}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Adding..." : "Add Property"}
          </button>
        </form>
      </div>

      <div className="host-listings">
        <h2>My Properties ({properties.length})</h2>

        {properties.length === 0 ? (
          <p>You have not added any properties yet.</p>
        ) : (
          properties.map((property) => (
            <div className="host-property-card" key={property._id}>
              {property.image && (
                <img
                  src={property.image}
                  alt={property.name}
                  style={{ width: "200px", borderRadius: "10px" }}
                />
              )}

              <h3>{property.name}</h3>
              <p>{property.location}</p>
              <p>₹{property.price} / night</p>
              <p>{property.description}</p>

              <button onClick={() => handleDelete(property._id)}>
                Delete Property
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default HostDashboard;