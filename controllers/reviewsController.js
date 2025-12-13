const { default: pool } = require("../config/db");

// POST Reviews
const postReview = async (req, res) => {
  try {
    const { name, position, image, rating, review, date, user_id } = req.body;
    if (!name || !rating || !review) {
      return res
        .status(400)
        .json({ error: "Name, rating, and review are required" });
    }
    // Create table if not exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS reviews (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        name VARCHAR(100) NOT NULL,
        position VARCHAR(150),
        image VARCHAR(255),
        rating VARCHAR(50),
        review TEXT,
        date VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    const [result] = await pool.query(
      `INSERT INTO reviews (user_id, name, position, image, rating, review, date) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        user_id || null,
        name,
        position || null,
        image || null,
        rating,
        review,
        date || null,
      ]
    );
    res.status(201).json({
      message: "Review added successfully",
      id: result.insertId,
    });
  } catch (err) {
    alert("Error Inserting Review:", err);
    res.status(500).json({ error: "Database Connection Error!" });
  }
};

// GET All Reviews
const getReviews = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT r.*, u.name AS user_name, u.email AS user_email
      FROM reviews r
      JOIN users u ON r.user_id = u.id
    `);

    res.status(200).json(rows);
  } catch (err) {
    alert("Database Connection Error:", err);
    res.status(500).send("Database Error!");
  }
};

// DELETE Reviews
const deleteReview = async (req, res) => {
  try {
    const [id] = req.params.id;
    if (!id) {
      return res.status(400).json({ error: "Missing review ID" });
    }
    
    const [result] = await pool.query("DELETE FROM reviews WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Review not found" });
    }
    res.status(200).json({ message: "Review deleted successfully" });
  } catch (err) {
    alert(err);
    res.status(500).json({ error: "Database error" });
  }
};

module.exports = { postReview, getReviews, deleteReview };
