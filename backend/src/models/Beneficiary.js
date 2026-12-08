import mongoose from 'mongoose';

const beneficiarySchema = new mongoose.Schema(
  {
    householdRef: { type: String, required: true, unique: true },
    beneficiaryName: { type: String, required: true },
    maskedId: { type: String, required: true },
    projectCode: { type: String, required: true },
    projectName: { type: String, required: true },
    verificationStatus: {
      type: String,
      enum: ['Verified', 'Pending', 'Flagged'],
      default: 'Pending',
    },
    rehabilitationStage: { type: Number, min: 1, max: 7, default: 1 },
    relocationStatus: {
      type: String,
      enum: ['Awaiting Gate Clearance', 'Eligible for Review', 'Scheduled', 'Relocated'],
      default: 'Awaiting Gate Clearance',
    },
    familySize: { type: Number, default: 4 },
    livelihoodCategory: { type: String, default: 'Daily Wage / Informal Sector' },
    accessibilityNeeds: { type: String, default: 'None reported' },
    documentsSubmitted: { type: Boolean, default: true },
    missingDocuments: [String],
    duplicateFlag: { type: Boolean, default: false },
    isDemoData: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Beneficiary', beneficiarySchema);
