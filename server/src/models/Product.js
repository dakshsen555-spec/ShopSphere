import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, trim: true, default: '' },
    comment: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    brand: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Electronics',
        'Mobiles',
        'Fashion',
        'Home & Kitchen',
        'Appliances',
        'Beauty',
        'Sports'
      ]
    },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 25 },
    images: [{ type: String, required: true }],
    specs: [{ label: String, value: String }],
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    listingType: {
      type: String,
      enum: ['retail', 'wholesale'],
      default: 'retail'
    },
    moq: { type: Number, default: 1, min: 1 },
    isDeal: { type: Boolean, default: false },
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    reviews: [reviewSchema]
  },
  { timestamps: true }
);

productSchema.index({ title: 'text', description: 'text', brand: 'text', category: 'text' });

export default mongoose.model('Product', productSchema);
