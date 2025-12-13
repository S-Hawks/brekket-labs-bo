const express = require("express");
const {
  getReviews,
  postReview,
  deleteReview,
} = require("../controllers/reviewsController");

//route object
const router = express.Router();

//Routes
router.post("/reviews", postReview);
router.get("/reviews", getReviews);
router.get("/reviews/:id", deleteReview);

module.exports = router;
