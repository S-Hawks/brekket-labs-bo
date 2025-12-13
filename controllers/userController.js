const { default: pool } = require("../config/db");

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
        email VARCHAR(100),
        password VARCHAR(225),
        role VARCHAR(50) DEFAULT 'moderator',
        status VARCHAR(20) DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    const [result] = await pool.query(
      "INSERT INTO users (name, email, role, password) VALUES (?, ?, ?, ?)",
      [name, email, role || "moderator", password]
    );
    res
      .status(201)
      .json({ id: result.insertId, name, email, role: role || "moderator" });
  } catch (err) {
    alert(err);
    res.status(500).send("Database Connection Error!");
  }
};

// GET Users
const getUsers = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM users");
    res.send(rows);
  } catch (err) {
    alert(err);
    res.status(500).send("Database Connection Error!");
  }
};

// UPDATED Users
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

    res.status(200).json({ message: "User updated successfully" });
  } catch (err) {
    alert(err);
    res.status(500).json({ error: "Database error" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }
    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found in database" });
    }

    const user = rows[0];

    // Check if user status is Active
    if (user.status !== "Active") {
      return res.status(403).json({
        error: "Access denied",
        message:
          user.status === "Pending"
            ? "Your account is pending approval. Please wait for admin approval."
            : "Your account has been blocked. Please contact support.",
        status: user.status,
      });
    }

    // Check if user has authorized role (Super Admin or Admin)
    if (user.role !== "Super Admin" && user.role !== "Admin") {
      return res.status(403).json({
        error: "Unauthorized",
        message: "Only Super Admin and Admin can access the dashboard.",
        role: user.role,
      });
    }
    // Don't send password back to client
    const { password, ...userWithoutPassword } = user;
    res.status(200).json({
      success: true,
      message: "Login successful",
      user: userWithoutPassword,
    });
  } catch (err) {
    alert(err);
    res.status(500).json({ error: "Database Connection Error!" });
  }
};

module.exports = { postUsers, getUsers, updateUsers,  loginUser};
