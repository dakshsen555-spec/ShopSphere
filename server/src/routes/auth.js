import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
const GMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;

function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || 'shopsphere_secret',
    { expiresIn: '7d' }
  );
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    businessName: user.businessName,
    phone: user.phone,
    address: user.address
  };
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, businessName, phone, address } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, Gmail ID, and password are required' });
    }
    if (!GMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ message: 'Please use a valid Gmail ID (@gmail.com)' });
    }

    const exists = await User.findOne({ email: email.trim().toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const allowedRole = ['customer', 'retailer', 'wholesaler'].includes(role) ? role : 'customer';
    const user = await User.create({
      name,
      email,
      password,
      role: allowedRole,
      businessName: businessName || '',
      phone: phone || '',
      address: address || {}
    });

    res.status(201).json({
      token: signToken(user),
      user: serializeUser(user)
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !GMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ message: 'Please sign in with a valid Gmail ID (@gmail.com)' });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !(await user.comparePassword(password || ''))) {
      return res.status(401).json({ message: 'Invalid Gmail ID or password' });
    }

    res.json({
      token: signToken(user),
      user: serializeUser(user)
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Login failed' });
  }
});

router.get('/me', protect, (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

router.put('/profile', protect, async (req, res) => {
  try {
    const { name, phone, businessName, address } = req.body;
    if (name) req.user.name = name;
    if (phone !== undefined) req.user.phone = phone;
    if (businessName !== undefined) req.user.businessName = businessName;
    if (address) req.user.address = { ...req.user.address, ...address };
    await req.user.save();
    res.json({ user: serializeUser(req.user) });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Profile update failed' });
  }
});

export default router;
