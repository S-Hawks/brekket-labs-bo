const express = require("express");
const {
  getProducts,
  postProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productsController");

//route object
const router = express.Router();

//Routes
router.post("/products", postProduct);
router.get("/products", getProducts);
router.put("/products/:id", updateProduct);
router.delete("/products/:id", deleteProduct);

module.exports = router;
