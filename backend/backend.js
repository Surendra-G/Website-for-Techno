require('dotenv').config();
const express = require('express');
const bcrypt = require('bcrypt');
const bodyParser = require('body-parser');
const cors = require('cors');
const pool = require('./db');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

// Enhanced CORS configuration
app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.use(bodyParser.json());

// Admin credentials
const ADMIN_EMAIL = 'admin@gmail.com';
const ADMIN_PASSWORD = 'admin#321';

// Create admin account if not exists
async function createAdminAccount() {
  try {
    const [existingAdmin] = await pool.query('SELECT * FROM Users WHERE email = ? AND role = "admin"', [ADMIN_EMAIL]);
    
    if (existingAdmin.length === 0) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
      
      await pool.query(
        'INSERT INTO Users (full_name, email, password, role) VALUES (?, ?, ?, ?)',
        ['Admin User', ADMIN_EMAIL, hashedPassword, 'admin']
      );
      console.log('Admin account created successfully');
    }
  } catch (error) {
    console.error('Error creating admin account:', error);
  }
}

createAdminAccount();


// Auth routes
app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({ error: 'Please fill in all fields' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match' });
    }

    const [existingUser] = await pool.query('SELECT * FROM Users WHERE email = ?', [email]);
    if (existingUser.length > 0) {
      return res.status(400).json({ error: 'Email already in use' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [result] = await pool.query(
      'INSERT INTO Users (full_name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, 'customer']
    );

    const [newUser] = await pool.query('SELECT * FROM Users WHERE id = ?', [result.insertId]);
    const token = jwt.sign(
      { id: newUser[0].id, email: newUser[0].email, role: newUser[0].role },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    const { password: _, ...userData } = newUser[0];
    res.status(201).json({ user: userData, token });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const [users] = await pool.query('SELECT * FROM Users WHERE email = ?', [email]);
    const user = users[0];
    
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    const { password: _, ...userData } = user;
    res.status(200).json({ user: userData, token });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// Middleware to verify JWT and admin role
const verifyAdmin = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};


// Middleware to verify JWT
const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Add this route to your existing backend code
app.post('/api/change-password', verifyToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userEmail = req.user.email;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }

    // Get user from database
    const [users] = await pool.query('SELECT * FROM Users WHERE email = ?', [userEmail]);
    const user = users[0];

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password in database
    await pool.query(
      'UPDATE Users SET password = ? WHERE email = ?',
      [hashedPassword, userEmail]
    );

    res.status(200).json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// Product routes
app.get('/api/products', async (req, res) => {
  try {
    const [products] = await pool.query('SELECT * FROM Products');
    res.status(200).json(products);
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/products', verifyAdmin, async (req, res) => {
  try {
    const { name, description, price, imageUrl, category } = req.body;
    
    if (!name || !description || !price || !imageUrl || !category) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const [result] = await pool.query(
      'INSERT INTO Products (name, description, price, image_url, category) VALUES (?, ?, ?, ?, ?)',
      [name, description, price, imageUrl, category]
    );

    const [newProduct] = await pool.query('SELECT * FROM Products WHERE id = ?', [result.insertId]);
    res.status(201).json(newProduct[0]);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});;

app.put('/api/products/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, imageUrl, category } = req.body;

    if (!name || !description || !price || !imageUrl || !category) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const [result] = await pool.query(
      'UPDATE Products SET name = ?, description = ?, price = ?, image_url = ?, category = ? WHERE id = ?',
      [name, description, price, imageUrl, category, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const [updatedProduct] = await pool.query('SELECT * FROM Products WHERE id = ?', [id]);
    res.status(200).json(updatedProduct[0]);
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// Review routes
app.post('/api/products/:id/reviews', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, rating, comment } = req.body;

    if (!userId || !rating) {
      return res.status(400).json({ error: 'User ID and rating are required' });
    }

    const [result] = await pool.query(
      'INSERT INTO Reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
      [id, userId, rating, comment]
    );

    const [newReview] = await pool.query('SELECT * FROM Reviews WHERE id = ?', [result.insertId]);
    res.status(201).json(newReview[0]);
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


app.get('/api/products/:id/reviews', async (req, res) => {
  try {
    const { id } = req.params;
    const [reviews] = await pool.query(`
      SELECT r.*, u.full_name as user_name 
      FROM Reviews r
      JOIN Users u ON r.user_id = u.id
      WHERE r.product_id = ?
    `, [id]);
    
    res.status(200).json(reviews);
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/products/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM Products WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.status(200).json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});




// Cart routes
app.post('/api/cart', verifyToken, async (req, res) => {
  try {
    const { product_id, quantity = 1 } = req.body;
    const user_id = req.user.id;

    if (!product_id) {
      return res.status(400).json({ error: 'Product ID is required' });
    }

    // Check if product exists
    const [product] = await pool.query('SELECT id FROM Products WHERE id = ?', [product_id]);
    if (product.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if item already in cart
    const [existingItem] = await pool.query(
      'SELECT * FROM Cart WHERE user_id = ? AND product_id = ?',
      [user_id, product_id]
    );

    if (existingItem.length > 0) {
      // Update quantity if item exists
      const newQuantity = existingItem[0].quantity + quantity;
      await pool.query(
        'UPDATE Cart SET quantity = ? WHERE user_id = ? AND product_id = ?',
        [newQuantity, user_id, product_id]
      );
    } else {
      // Add new item to cart
      await pool.query(
        'INSERT INTO Cart (user_id, product_id, quantity) VALUES (?, ?, ?)',
        [user_id, product_id, quantity]
      );
    }

    res.status(200).json({ message: 'Product added to cart successfully' });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/cart', verifyToken, async (req, res) => {
  try {
    const user_id = req.user.id;

    const [cartItems] = await pool.query(`
      SELECT c.id, c.product_id, c.quantity, p.name, p.price, p.image_url
      FROM Cart c
      JOIN Products p ON c.product_id = p.id
      WHERE c.user_id = ?
    `, [user_id]);

    res.status(200).json(cartItems);
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/cart/:product_id', verifyToken, async (req, res) => {
  try {
    const user_id = req.user.id;
    const { product_id } = req.params;

    const [result] = await pool.query(
      'DELETE FROM Cart WHERE user_id = ? AND product_id = ?',
      [user_id, product_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    res.status(200).json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/cart/:product_id', verifyToken, async (req, res) => {
  try {
    const user_id = req.user.id;
    const { product_id } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'Valid quantity is required' });
    }

    const [result] = await pool.query(
      'UPDATE Cart SET quantity = ? WHERE user_id = ? AND product_id = ?',
      [quantity, user_id, product_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    res.status(200).json({ message: 'Cart updated successfully' });
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


app.post('/api/checkout', verifyToken, async (req, res) => {
  try {
    const user_id = req.user.id;
    const { paymentDetails, shippingAddress, email } = req.body;

    // Validate required fields
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    if (!paymentDetails || !paymentDetails.cardNumber || !paymentDetails.cvv || !paymentDetails.cardholderName) {
      return res.status(400).json({ error: 'Payment details are incomplete' });
    }

    // Get cart items
    const [cartItems] = await pool.query(`
      SELECT c.product_id, c.quantity, p.name, p.price, p.image_url
      FROM Cart c
      JOIN Products p ON c.product_id = p.id
      WHERE c.user_id = ?
    `, [user_id]);

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Calculate total amount
    const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Start transaction
    const conn = await pool.getConnection();
    await conn.beginTransaction();

    try {
      // Create order record
      const [orderResult] = await conn.query(
        'INSERT INTO Orders (user_id, order_items, total_amount, payment_status, shipping_address, email) VALUES (?, ?, ?, ?, ?, ?)',
        [
          user_id,
          JSON.stringify(cartItems),
          totalAmount,
          'completed',
          shippingAddress || 'Nepal',
          email
        ]
      );

      // Clear the cart
      await conn.query('DELETE FROM Cart WHERE user_id = ?', [user_id]);

      await conn.commit();
      conn.release();

      res.status(201).json({
        message: 'Order placed successfully',
        orderId: orderResult.insertId
      });
    } catch (error) {
      await conn.rollback();
      conn.release();
      console.error('Transaction error:', error);
      throw error;
    }
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ error: 'Checkout failed. Please try again.' });
  }
});


// Sales summary endpoint
app.get('/api/sales/summary', verifyAdmin, async (req, res) => {
  try {
    // Today's sales
    const [todaySales] = await pool.query(`
      SELECT 
        SUM(total_amount) as total_sales,
        COUNT(*) as order_count
      FROM Orders 
      WHERE DATE(created_at) = CURDATE()
      AND payment_status = 'completed'
    `);

    // Weekly sales
    const [weeklySales] = await pool.query(`
      SELECT 
        SUM(total_amount) as total_sales,
        COUNT(*) as order_count
      FROM Orders 
      WHERE YEARWEEK(created_at, 1) = YEARWEEK(CURDATE(), 1)
      AND payment_status = 'completed'
    `);

    // Monthly sales
    const [monthlySales] = await pool.query(`
      SELECT 
        SUM(total_amount) as total_sales,
        COUNT(*) as order_count
      FROM Orders 
      WHERE YEAR(created_at) = YEAR(CURDATE())
      AND MONTH(created_at) = MONTH(CURDATE())
      AND payment_status = 'completed'
    `);

    res.json({
      today: todaySales[0] || { total_sales: 0, order_count: 0 },
      weekly: weeklySales[0] || { total_sales: 0, order_count: 0 },
      monthly: monthlySales[0] || { total_sales: 0, order_count: 0 }
    });
  } catch (error) {
    console.error('Sales summary error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Sales trend endpoint (last 30 days)
app.get('/api/sales/trend', verifyAdmin, async (req, res) => {
  try {
    const [salesTrend] = await pool.query(`
      SELECT 
        DATE(created_at) as date,
        SUM(total_amount) as sales,
        COUNT(*) as orders
      FROM Orders
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      AND payment_status = 'completed'
      GROUP BY DATE(created_at)
      ORDER BY DATE(created_at)
    `);

    res.json(salesTrend);
  } catch (error) {
    console.error('Sales trend error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});



// Get all users (admin only)
app.get('/api/users', verifyAdmin, async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id, full_name, email, role, created_at FROM Users');
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all reviews
app.get('/api/reviews', verifyAdmin, async (req, res) => {
  try {
    const [reviews] = await pool.query(`
      SELECT r.*, u.full_name as user_name, p.name as product_name
      FROM Reviews r
      LEFT JOIN Users u ON r.user_id = u.id
      LEFT JOIN Products p ON r.product_id = p.id
      ORDER BY r.created_at DESC
    `);
    res.json(reviews);
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get product categories
app.get('/api/products/categories', verifyAdmin, async (req, res) => {
  try {
    const [categories] = await pool.query(`
      SELECT DISTINCT category FROM Products WHERE category IS NOT NULL
    `);
    res.json(categories.map(c => c.category));
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add this to your backend
app.get('/api/orders', verifyAdmin, async (req, res) => {
  try {
    console.log('Received request for orders'); // Add logging
    const limit = parseInt(req.query.limit) || 10;
    const [orders] = await pool.query(`
      SELECT o.*, u.full_name as user_name, u.email as user_email
      FROM Orders o
      LEFT JOIN Users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
      LIMIT ?
    `, [limit]);
    
    console.log(`Found ${orders.length} orders`); // Add logging
    
    const parsedOrders = orders.map(order => ({
      ...order,
      order_items: JSON.parse(order.order_items)
    }));
    
    res.json(parsedOrders);
  } catch (error) {
    console.error('Detailed orders error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});



// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});