import express from 'express';
import Product from '../models/Product.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const {
      q,
      category,
      listingType,
      minPrice,
      maxPrice,
      minRating,
      inStock,
      isDeal,
      seller,
      sort
    } = req.query;

    const filter = {};
    if (listingType && ['retail', 'wholesale'].includes(listingType)) {
      filter.listingType = listingType;
    }
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (seller) {
      filter.seller = seller;
    }
    if (isDeal === 'true') {
      filter.isDeal = true;
    }
    if (inStock === 'true') {
      filter.stock = { $gt: 0 };
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (minRating) {
      filter.rating = { $gte: Number(minRating) };
    }
    if (q && q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { brand: regex }, { category: regex }, { description: regex }];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    else if (sort === 'price_desc') sortOption = { price: -1 };
    else if (sort === 'rating') sortOption = { rating: -1, numReviews: -1 };

    const products = await Product.find(filter)
      .populate('seller', 'name businessName role')
      .sort(sortOption);

    res.json({ products });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load products' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'seller',
      'name businessName role email'
    );
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ product });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load product' });
  }
});

router.post('/', protect, authorize('retailer', 'wholesaler'), async (req, res) => {
  try {
    const { title, description, brand, category, price, mrp, stock, images, specs, moq, isDeal } =
      req.body;
    const listingType = req.user.role === 'wholesaler' ? 'wholesale' : 'retail';

    const product = await Product.create({
      title,
      description,
      brand,
      category,
      price: Number(price),
      mrp: Number(mrp || price),
      stock: Number(stock ?? 20),
      images: images?.length ? images : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'],
      specs: specs || [],
      seller: req.user._id,
      listingType,
      moq: listingType === 'wholesale' ? Number(moq || 10) : 1,
      isDeal: Boolean(isDeal)
    });

    const populated = await product.populate('seller', 'name businessName role');
    res.status(201).json({ product: populated });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to create product' });
  }
});

router.put('/:id', protect, authorize('retailer', 'wholesaler'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    if (product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own listings' });
    }

    const fields = ['title', 'description', 'brand', 'category', 'price', 'mrp', 'stock', 'images', 'specs', 'moq', 'isDeal'];
    for (const key of fields) {
      if (req.body[key] !== undefined) {
        product[key] = req.body[key];
      }
    }
    await product.save();
    const populated = await product.populate('seller', 'name businessName role');
    res.json({ product: populated });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update product' });
  }
});

router.delete('/:id', protect, authorize('retailer', 'wholesaler'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    if (product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own listings' });
    }
    await product.deleteOne();
    res.json({ message: 'Product removed' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete product' });
  }
});

router.post('/:id/reviews', protect, async (req, res) => {
  try {
    const { rating, title, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const existing = product.reviews.find((r) => r.user.toString() === req.user._id.toString());
    if (existing) {
      existing.rating = Number(rating);
      existing.title = title || '';
      existing.comment = comment;
    } else {
      product.reviews.unshift({
        user: req.user._id,
        userName: req.user.name,
        rating: Number(rating),
        title: title || '',
        comment
      });
    }

    product.numReviews = product.reviews.length;
    product.rating = Number(
      (product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.numReviews).toFixed(1)
    );
    await product.save();
    res.status(201).json({ product });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to submit review' });
  }
});

export default router;
