import express from 'express';
import Order, { ORDER_STAGES } from '../models/Order.js';
import Product from '../models/Product.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

function generateOtp() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function generateOrderNumber() {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `SS-${rand}`;
}

router.post('/', protect, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, paymentStatus, stripeSessionId } = req.body;
    if (!items || !items.length) {
      return res.status(400).json({ message: 'Order must contain at least one item' });
    }

    const orderItems = [];
    let subtotal = 0;

    for (const entry of items) {
      const product = await Product.findById(entry.productId);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${entry.productId}` });
      }
      const qty = Math.max(1, Number(entry.quantity || 1));
      if (product.stock < qty) {
        return res.status(400).json({ message: `Insufficient stock for ${product.title}` });
      }

      product.stock -= qty;
      await product.save();

      subtotal += product.price * qty;
      orderItems.push({
        product: product._id,
        seller: product.seller,
        title: product.title,
        image: product.images[0],
        price: product.price,
        quantity: qty
      });
    }

    const deliveryFee = subtotal >= 499 ? 0 : 40;
    const totalAmount = subtotal + deliveryFee;

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      buyer: req.user._id,
      buyerRole: req.user.role,
      items: orderItems,
      shippingAddress,
      paymentMethod: paymentMethod || 'stripe',
      paymentStatus: paymentStatus || (paymentMethod === 'cod' ? 'Pending' : 'Paid'),
      stripeSessionId: stripeSessionId || '',
      subtotal,
      deliveryFee,
      totalAmount,
      status: 'Placed',
      trackingHistory: [
        {
          status: 'Placed',
          note: 'Order placed and awaiting seller confirmation'
        }
      ],
      deliveryOtp: generateOtp(),
      otpVerified: false
    });

    res.status(201).json({ order });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Order creation failed' });
  }
});

router.get('/mine', protect, async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user._id })
      .populate('items.seller', 'name businessName role')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch orders' });
  }
});

router.get('/seller', protect, authorize('retailer', 'wholesaler'), async (req, res) => {
  try {
    const orders = await Order.find({ 'items.seller': req.user._id })
      .populate('buyer', 'name email phone role businessName')
      .sort({ createdAt: -1 });

    const sanitized = orders.map((order) => {
      const obj = order.toObject();
      if (!obj.otpVerified) {
        delete obj.deliveryOtp;
      }
      return obj;
    });

    res.json({ orders: sanitized });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch seller orders' });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('buyer', 'name email role')
      .populate('items.seller', 'name businessName role');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const isBuyer = order.buyer?._id?.toString() === req.user._id.toString();
    const isSeller = order.items.some((i) => i.seller?._id?.toString() === req.user._id.toString());
    if (!isBuyer && !isSeller) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const obj = order.toObject();
    if (!isBuyer && !obj.otpVerified) {
      delete obj.deliveryOtp;
    }

    res.json({ order: obj });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load order' });
  }
});

router.patch('/:id/stage', protect, authorize('retailer', 'wholesaler'), async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const isSeller = order.items.some((i) => i.seller.toString() === req.user._id.toString());
    if (!isSeller) {
      return res.status(403).json({ message: 'Not authorized for this order' });
    }

    if (status === 'Delivered') {
      return res.status(400).json({ message: 'Delivered status requires OTP verification' });
    }

    if (!ORDER_STAGES.includes(status) && status !== 'Cancelled') {
      return res.status(400).json({ message: 'Invalid order stage' });
    }

    order.status = status;
    order.trackingHistory.push({
      status,
      note: note || `Order marked as ${status}`
    });

    await order.save();
    const obj = order.toObject();
    if (!obj.otpVerified) delete obj.deliveryOtp;
    res.json({ order: obj });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update stage' });
  }
});

router.post('/:id/verify-otp', protect, authorize('retailer', 'wholesaler'), async (req, res) => {
  try {
    const { otp } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const isSeller = order.items.some((i) => i.seller.toString() === req.user._id.toString());
    if (!isSeller) {
      return res.status(403).json({ message: 'Not authorized for this order' });
    }

    if (String(otp).trim() !== order.deliveryOtp) {
      return res.status(400).json({ message: 'Incorrect delivery OTP' });
    }

    order.otpVerified = true;
    order.status = 'Delivered';
    if (order.paymentMethod === 'cod') {
      order.paymentStatus = 'Paid';
    }
    order.trackingHistory.push({
      status: 'Delivered',
      note: 'Delivery verified via buyer 4-digit OTP'
    });

    await order.save();
    res.json({ order });
  } catch (err) {
    res.status(400).json({ message: err.message || 'OTP verification failed' });
  }
});

export default router;
