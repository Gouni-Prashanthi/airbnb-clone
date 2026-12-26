import React, { useState, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, "");

function HostDashboard() {
  const [properties, setProperties] = useState([]);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState(null);

  const token = localStorage.getItem("token");

  const fetchProperties = async () => {
    if (!token) {
      window.location.href = "/login";
      return;
    }

    if (!API_URL) {
      alert("Backend URL is missing. Check Vercel environment variables.");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/host/my-properties`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load properties.");
      }

      setProperties(Array.isArray(data) ? data : data.properties || []);

    } catch (error) {
      alert(error.message || "Unable to connect to server.");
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

    if (!API_URL) {
      alert("Backend URL is missing.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/host/add`, {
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
      });

      const responseText = await response.text();
console.log("UPDATE STATUS:", response.status);
console.log("UPDATE RESPONSE:", responseText);

const data = JSON.parse(responseText);

      if (!response.ok) {
        throw new Error(data.message || "Unable to add property.");
      }

      alert("Property added successfully!");

      setName("");
      setLocation("");
      setPrice("");
      setDescription("");
      setImage("");

      await fetchProperties();

    } catch (error) {
      alert(error.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

const handleEdit = (property) => {
  setEditId(property._id);
  setName(property.name);
  setLocation(property.location);
  setPrice(property.price);
  setDescription(property.description);
  setImage(property.image || "");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
};

const handleUpdateProperty = async (e) => {
  e.preventDefault();

  try {
    setLoading(true);

    const response = await fetch(
      `${API_URL}/api/host/update/${editId}`,
      {
        method: "PUT",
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
      throw new Error(data.message || "Update failed.");
    }

    alert("Property updated successfully!");

    setEditId(null);
    setName("");
    setLocation("");
    setPrice("");
    setDescription("");
    setImage("");

    await fetchProperties();

  } catch (error) {
    alert(error.message || "Unable to update property.");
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
        `${API_URL}/api/host/delete/${id}`,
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
      await fetchProperties();

    } catch (error) {
      alert(error.message || "Unable to connect to server.");
    }
  };

  return (
    <div className="host-dashboard">
      <h1>Host Dashboard</h1>
      <p>Manage your properties and listings.</p>

      <div className="host-form">
        <h2>{editId ? "Edit Property" : "Add New Property"}</h2>

        <form onSubmit={editId ? handleUpdateProperty : handleAddProperty}>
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
            {loading
  ? (editId ? "Updating..." : "Adding...")
  : (editId ? "Update Property" : "Add Property")}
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
              {(property.image || property.name === "Luxury Villa") && (
                <img
                  src={property.image || "https://images.unsplash.com/photo-1613490493576-7fde63acd811"}
                  alt={property.name}
                  style={{
                    width: "200px",
                    borderRadius: "10px"
                  }}
                />
              )}

              <h3>{property.name}</h3>
              <p>{property.location}</p>
              <p>₹{property.price} / night</p>
              <p>{property.description}</p>

              <button onClick={() => handleEdit(property)}>
  Edit Property
</button>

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