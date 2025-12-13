const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 3000;

//middleware
app.use(cors());
app.use(express.json());

//Get All Routes
app.use("", require("./Routes/usersRoutes"));
app.use("", require("./Routes/reviewsRoutes"));
app.use("", require("./Routes/productsRoutes"));
app.listen(port, () => {
  console.log(`User Server Started on Port: ${port}`);
});
