const express = require('express');
const Razorpay = require('razorpay');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Razorpay credentials (Test keys)
const razorpay = new Razorpay({
  key_id: 'rzp_test_9xpsdNjk1nk7yG', // Replace with your key_id
  key_secret: 'zKks7Zz7NiRViMFFvbLaVXwo', // Replace with your key_secret
});

// Route to create order
app.post('/create-order', async (req, res) => {
  const { amount } = req.body;

  if (!amount) {
    return res.status(400).json({ error: 'Amount is required' });
  }

  const options = {
    amount: amount * 100, // Razorpay needs amount in paise
    currency: 'INR',
    receipt: 'receipt_' + Math.random().toString(36).substring(2, 10),
  };

  try {
    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (err) {
    console.error('Error creating Razorpay order:', err);
    res.status(500).json({ error: 'Failed to create Razorpay order' });
  }
});

// Start the server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`✅ Razorpay backend running at http://localhost:${PORT}`);
});
