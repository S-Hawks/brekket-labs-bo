const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:3000"],
    credentials: true,
  })
);
app.use(express.json());

// Routes
app.use("", require("./Routes/authRoutes"));
app.use("", require("./Routes/usersRoutes"));
app.use("", require("./Routes/reviewsRoutes"));
app.use("", require("./Routes/productsRoutes"));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: "Something went wrong!",
  });
});

app.listen(port, () => {
  console.log(`Server Started on Port: ${port}`);
});
