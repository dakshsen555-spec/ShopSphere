import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    reply: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['Open', 'Answered'], default: 'Open' },
    repliedAt: { type: Date }
  },
  { timestamps: true }
);

export default mongoose.model('Inquiry', inquirySchema);
