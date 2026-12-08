import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    message: { type: String, required: true },
    severity: {
      type: String,
      enum: ['critical', 'warning', 'info', 'success'],
      default: 'info',
    },
    category: { type: String, required: true },
    projectCode: { type: String, default: '' },
    projectName: { type: String, default: '' },
    read: { type: Boolean, default: false },
    issueType: { type: String, default: '' },
    concernCode: { type: String, unique: true, sparse: true },
    concernStatus: {
      type: String,
      enum: ['Received', 'Assigned', 'In progress', 'Resolved'],
    },
    concernHistory: [
      {
        status: {
          type: String,
          enum: ['Received', 'Assigned', 'In progress', 'Resolved'],
          required: true,
        },
        message: { type: String, required: true },
        updatedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Alert', alertSchema);
