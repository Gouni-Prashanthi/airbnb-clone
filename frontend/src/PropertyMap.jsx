import React from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup
} from "react-leaflet";

function PropertyMap() {
  const properties = [
    {
      name: "Luxury Villa",
      location: "Hyderabad",
      position: [17.385, 78.4867]
    },
    {
      name: "Modern House",
      location: "Bangalore",
      position: [12.9716, 77.5946]
    },
    {
      name: "Beautiful Home",
      location: "Goa",
      position: [15.2993, 74.124]
    }
  ];

  return (
    <div className="property-map">
      <MapContainer
        center={[16.5, 78.5]}
        zoom={5}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {properties.map((property) => (
          <CircleMarker
            key={property.name}
            center={property.position}
            radius={9}
          >
            <Popup>
              <strong>{property.name}</strong>
              <br />
              {property.location}, India
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}

export default PropertyMap;