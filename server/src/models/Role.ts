import mongoose, { Document, Schema } from 'mongoose';

export interface IRole extends Document {
  name: string;
  description: string;
  permissions: string[];
  isSystem: boolean;
}

const RoleSchema = new Schema<IRole>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    permissions: [{ type: String, required: true }],
    isSystem: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const Role = mongoose.models.Role || mongoose.model<IRole>('Role', RoleSchema);
