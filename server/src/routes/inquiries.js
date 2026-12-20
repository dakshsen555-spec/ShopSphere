import express from 'express';
import Inquiry from '../models/Inquiry.js';
import Product from '../models/Product.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/product/:productId', async (req, res) => {
  try {
    const inquiries = await Inquiry.find({ product: req.params.productId })
      .populate('buyer', 'name role')
      .populate('seller', 'name businessName role')
      .sort({ createdAt: -1 });
    res.json({ inquiries });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load inquiries' });
  }
});

router.get('/mine', protect, async (req, res) => {
  try {
    const inquiries = await Inquiry.find({ buyer: req.user._id })
      .populate('product', 'title images price')
      .populate('seller', 'name businessName role')
      .sort({ createdAt: -1 });
    res.json({ inquiries });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load your inquiries' });
  }
});

router.get('/seller', protect, authorize('retailer', 'wholesaler'), async (req, res) => {
  try {
    const inquiries = await Inquiry.find({ seller: req.user._id })
      .populate('product', 'title images price listingType')
      .populate('buyer', 'name email role businessName')
      .sort({ createdAt: -1 });
    res.json({ inquiries });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load seller inquiries' });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { productId, subject, message } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const inquiry = await Inquiry.create({
      product: product._id,
      buyer: req.user._id,
      seller: product.seller,
      subject: subject || `Question about ${product.title}`,
      message
    });

    const populated = await inquiry.populate([
      { path: 'buyer', select: 'name role' },
      { path: 'seller', select: 'name businessName role' },
      { path: 'product', select: 'title images price' }
    ]);

    res.status(201).json({ inquiry: populated });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to submit inquiry' });
  }
});

router.patch('/:id/reply', protect, authorize('retailer', 'wholesaler'), async (req, res) => {
  try {
    const { reply } = req.body;
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }
    if (inquiry.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to reply to this inquiry' });
    }

    inquiry.reply = reply;
    inquiry.status = 'Answered';
    inquiry.repliedAt = new Date();
    await inquiry.save();

    const populated = await inquiry.populate([
      { path: 'buyer', select: 'name email role businessName' },
      { path: 'product', select: 'title images price listingType' }
    ]);

    res.json({ inquiry: populated });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to send reply' });
  }
});

export default router;
