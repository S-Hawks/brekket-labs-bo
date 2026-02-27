const { default: pool } = require("../config/db");

// POST Single Product
const postProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      image,
      description,
      features,
      technologies,
      howToUse,
      user_id,
    } = req.body;

    if (!name || !category || !description) {
      return res
        .status(400)
        .json({ error: "Name, category, and description are required" });
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(100),
        image VARCHAR(500),
        description TEXT,
        features JSON,
        technologies JSON,
        howToUse JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Insert single product
    const [result] = await pool.query(
      `INSERT INTO products (user_id, name, category, image, description, features, technologies, howToUse) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user_id || null,
        name,
        category,
        image || null,
        description,
        JSON.stringify(features || []),
        JSON.stringify(technologies || []),
        JSON.stringify(howToUse || []),
      ]
    );
    res.status(201).json({
      message: "Product added successfully",
      id: result.insertId,
    });
  } catch (err) {
    //console.error("Error Inserting Product:", err);
    res.status(500).json({ error: "Database Connection Error!" });
  }
};

// GET All Products
const getProducts = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.*, u.name AS user_name, u.email AS user_email
      FROM products p
      LEFT JOIN users u ON p.user_id = u.id
    `);

    // Parse JSON fields with error handling
    const productsData = rows.map((product) => {
      const parseJSONField = (field) => {
        if (!field) return [];
        if (Array.isArray(field)) {
          return field;
        }
        if (typeof field === "string") {
          try {
            return JSON.parse(field);
          } catch (error) {
            console.warn(`Invalid JSON in field: ${field}`);
            return [];
          }
        }
        return [];
      };
      return {
        ...product,
        features: parseJSONField(product.features),
        technologies: parseJSONField(product.technologies),
        howToUse: parseJSONField(product.howToUse),
      };
    });

    res.status(200).json(productsData);
  } catch (err) {
    //console.error("Database Connection Error:", err);
    res.status(500).json({ error: "Database Error!" });
  }
};

// UPDATE Product
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      category,
      image,
      description,
      features,
      technologies,
      howToUse,
    } = req.body;

    if (!id) {
      return res.status(400).json({ error: "Missing product ID" });
    }

    const [existing] = await pool.query("SELECT * FROM products WHERE id = ?", [
      id,
    ]);
    if (existing.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    const fields = [];
    const values = [];

    if (name) {
      fields.push("name = ?");
      values.push(name);
    }
    if (category) {
      fields.push("category = ?");
      values.push(category);
    }
    if (image !== undefined) {
      fields.push("image = ?");
      values.push(image);
    }
    if (description) {
      fields.push("description = ?");
      values.push(description);
    }
    if (features) {
      fields.push("features = ?");
      values.push(JSON.stringify(features));
    }
    if (technologies) {
      fields.push("technologies = ?");
      values.push(JSON.stringify(technologies));
    }
    if (howToUse) {
      fields.push("howToUse = ?");
      values.push(JSON.stringify(howToUse));
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    values.push(id);
    const sql = `UPDATE products SET ${fields.join(", ")} WHERE id = ?`;
    await pool.query(sql, values);

    res
      .status(200)
      .json({ success: true, message: "Product updated successfully" });
  } catch (err) {
    //console.error("Update product error:", err);
    res.status(500).json({ error: "Database error" });
  }
};

// DELETE Product
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ error: "Missing product ID" });
    }
    const [result] = await pool.query("DELETE FROM products WHERE id = ?", [
      id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (err) {
    //console.error(err);
    res.status(500).json({ error: "Database error" });
  }
};

module.exports = { postProduct, getProducts, updateProduct, deleteProduct };
