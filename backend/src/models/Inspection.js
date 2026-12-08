import mongoose from 'mongoose';

const inspectionSchema = new mongoose.Schema(
  {
    inspectionCode: { type: String, required: true, unique: true },
    projectCode: { type: String, required: true },
    projectName: { type: String, required: true },
    serviceKey: { type: String, required: true },
    serviceName: { type: String, required: true },
    department: { type: String, required: true },
    inspectorName: { type: String, required: true },
    scheduledDate: { type: String, required: true },
    completedDate: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Scheduled', 'In Progress', 'Passed', 'Failed', 'Re-inspection Required'],
      default: 'Scheduled',
    },
    findings: { type: String, default: '' },
    correctiveAction: { type: String, default: '' },
    evidenceRef: { type: String, default: '' },
    isDemoData: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Inspection', inspectionSchema);
