const pool = require("../config/db").default;
const bcrypt = require("bcryptjs");

// POST Users 
const postUsers = async (req, res) => {
  try {
    const { name, email, role, password } = req.body;
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ error: "Name, email, and password are required" });
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(50),
        email VARCHAR(100) UNIQUE,
        password VARCHAR(255),
        role VARCHAR(50) DEFAULT 'Moderator',
        status VARCHAR(20) DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Check if user already exists
    const [existingUser] = await pool.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );
    if (existingUser.length > 0) {
      return res
        .status(409)
        .json({ error: "User with this email already exists" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [result] = await pool.query(
      "INSERT INTO users (name, email, role, password) VALUES (?, ?, ?, ?)",
      [name, email, role || "Moderator", hashedPassword]
    );

    res.status(201).json({
      success: true,
      id: result.insertId,
      name,
      email,
      role: role || "Moderator",
    });
  } catch (err) {
    console.error("Create user error:", err);
    res.status(500).json({ error: "Database Connection Error!" });
  }
};

// GET Users
const getUsers = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, name, email, role, status, created_at, updated_at FROM users"
    );
    res.json({ success: true, users: rows });
  } catch (err) {
    console.error("Get users error:", err);
    res.status(500).json({ error: "Database Connection Error!" });
  }
};

// UPDATE Users
const updateUsers = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role } = req.body;

    if (!id) {
      return res.status(400).json({ error: "Missing user ID" });
    }

    const [existing] = await pool.query("SELECT * FROM users WHERE id = ?", [
      id,
    ]);
    if (existing.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const fields = [];
    const values = [];

    if (name) {
      fields.push("name = ?");
      values.push(name);
    }
    if (email) {
      fields.push("email = ?");
      values.push(email);
    }
    if (role) {
      fields.push("role = ?");
      values.push(role);
    }
    if (fields.length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }
    values.push(id);

    const sql = `UPDATE users SET ${fields.join(", ")} WHERE id = ?`;
    await pool.query(sql, values);

    res
      .status(200)
      .json({ success: true, message: "User updated successfully" });
  } catch (err) {
    console.error("Update user error:", err);
    res.status(500).json({ error: "Database error" });
  }
};

// UPDATE User Status
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!id || !status) {
      return res.status(400).json({ error: "User ID and status are required" });
    }

    if (!["Active", "Pending", "Blocked"].includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    const [existing] = await pool.query("SELECT * FROM users WHERE id = ?", [
      id,
    ]);
    if (existing.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    await pool.query("UPDATE users SET status = ? WHERE id = ?", [status, id]);

    res
      .status(200)
      .json({ success: true, message: "User status updated successfully" });
  } catch (err) {
    console.error("Update status error:", err);
    res.status(500).json({ error: "Database error" });
  }
};

// DELETE User
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const [existing] = await pool.query("SELECT * FROM users WHERE id = ?", [
      id,
    ]);
    if (existing.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    await pool.query("DELETE FROM users WHERE id = ?", [id]);

    res
      .status(200)
      .json({ success: true, message: "User deleted successfully" });
  } catch (err) {
    console.error("Delete user error:", err);
    res.status(500).json({ error: "Database error" });
  }
};

module.exports = {
  postUsers,
  getUsers,
  updateUsers,
  updateUserStatus,
  deleteUser,
};
