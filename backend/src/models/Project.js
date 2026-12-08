import mongoose from 'mongoose';

const stageHistorySchema = new mongoose.Schema(
  {
    timestamp: { type: Date, default: Date.now },
    actor: String,
    action: String,
    note: String,
  },
  { _id: false }
);

const lifecycleStageSchema = new mongoose.Schema(
  {
    stageNumber: { type: Number, required: true },
    name: { type: String, required: true },
    status: {
      type: String,
      enum: ['Completed', 'In Progress', 'Pending', 'Blocked'],
      default: 'Pending',
    },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    responsibleDepartment: { type: String, required: true },
    updatedAt: { type: Date, default: Date.now },
    history: [stageHistorySchema],
  },
  { _id: false }
);

const reverificationEntrySchema = new mongoose.Schema(
  {
    date: { type: Date, default: Date.now },
    previousStatus: String,
    newStatus: String,
    actor: String,
    actorRole: String,
    note: String,
  },
  { _id: false }
);

const serviceIndicatorSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    number: { type: Number, required: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    isCritical: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['Verified', 'Pending', 'Failed', 'Not applicable'],
      default: 'Pending',
    },
    notApplicableJustification: { type: String, default: '' },
    responsibleDepartment: { type: String, required: true },
    inspectorName: { type: String, default: '' },
    inspectorId: { type: String, default: '' },
    verificationDate: { type: Date },
    evidenceNotes: { type: String, default: '' },
    correctiveActionRequired: { type: String, default: '' },
    documents: [
      {
        title: String,
        type: String,
        ref: String,
        _id: false,
      },
    ],
    reverificationHistory: [reverificationEntrySchema],
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    projectCode: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    ulb: { type: String, required: true },
    zone: { type: String, required: true },
    ward: { type: String, required: true },
    developerName: { type: String, required: true },
    householdsCount: { type: Number, required: true },
    constructionProgress: { type: Number, min: 0, max: 100, default: 0 },
    targetCompletionDate: { type: String },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
      address: String,
      isSampleLocation: { type: Boolean, default: true },
      boundaryCoords: [[Number]],
    },
    lifecycleStages: [lifecycleStageSchema],
    services: [serviceIndicatorSchema],
    gatingStatus: {
      type: String,
      enum: ['BLOCKED', 'ELIGIBLE FOR AUTHORISED REVIEW'],
      default: 'BLOCKED',
    },
    livelihoodMetrics: {
      avgDistanceToEmploymentKm: { type: Number, default: 3.5 },
      publicTransportScore: { type: Number, default: 70 },
      educationAccessScore: { type: Number, default: 75 },
      healthcareAccessScore: { type: Number, default: 72 },
      essentialServicesScore: { type: Number, default: 65 },
    },
    isDemoData: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Project', projectSchema);
