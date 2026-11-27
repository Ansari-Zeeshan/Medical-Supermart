import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: 'Store Owner' | 'Manager' | 'Pharmacist' | 'Cashier' | 'Inventory Manager' | 'Viewer' | 'Customer';
  permissions: string[];
  phone?: string;
  status: 'Active' | 'Inactive';
  licenseNumber?: string;
  branchName?: string;
  emergencyContact?: string;
  address?: string;
  bio?: string;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true },
    role: {
      type: String,
      required: true,
      enum: ['Store Owner', 'Manager', 'Pharmacist', 'Cashier', 'Inventory Manager', 'Viewer', 'Customer'],
      default: 'Viewer'
    },
    permissions: [{ type: String }],
    phone: { type: String, default: '' },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    licenseNumber: { type: String, default: '' },
    branchName: { type: String, default: 'Mediseba Flagship — Mumbai Central' },
    emergencyContact: { type: String, default: '' },
    address: { type: String, default: '' },
    bio: { type: String, default: '' },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, default: '' }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id ? ret._id.toString() : ret.id;
        delete ret.password;
        delete ret.twoFactorSecret;
        return ret;
      }
    }
  }
);

// Pre-save hook to hash password before persisting to MongoDB
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err: any) {
    next(err);
  }
});

// Instance method to compare password
UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
