const express = require("express");
const {
  getUsers,
  postUsers,
  updateUsers,
  loginUser,
} = require("../controllers/userController");

//route object
const router = express.Router();

//Routes
router.post("/users", postUsers);
router.get("/users", getUsers);
router.get("/users/:id", updateUsers);
router.post("/login", loginUser);

module.exports = router;
