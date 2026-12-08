import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      required: true,
      enum: [
        'super_admin',
        'commissioner',
        'department_officer',
        'field_inspector',
        'project_developer',
        'auditor',
      ],
    },
    roleLabel: { type: String, required: true },
    department: { type: String, default: 'ULB Administration' },
    ulb: { type: String, default: 'All ULBs' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
