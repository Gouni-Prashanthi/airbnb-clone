const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
    console.log("Request received:", req.method, req.url);
    next();
});

app.use("/api/auth", require("./routes/auth"));
app.use("/api/reviews", require("./routes/review"));
app.use("/api/host", require("./routes/host"));
app.use("/api/properties", require("./routes/property"));
app.use("/api/bookings", require("./routes/booking"));

app.get("/", (req, res) => {
    res.send("Airbnb Clone Backend Running");
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch((error) => console.log("MongoDB Error:", error));

app.listen(5000, () => {
    console.log("Server running on port 5000");
});