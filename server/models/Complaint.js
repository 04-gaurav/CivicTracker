import mongoose from 'mongoose';

export const COMPLAINT_CATEGORIES = [
  'Road Damage / Potholes',
  'Garbage Collection',
  'Water Supply',
  'Streetlight Issues',
  'Drainage Problems',
  'Sewerage Problems',
  'Public Property Damage',
  'Electricity Issues',
  'Other Civic Issues',
];

export const COMPLAINT_STATUSES = [
  'PENDING',
  'UNDER_REVIEW',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
  'CLOSED',
  'REJECTED',
];

export const COMPLAINT_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Please provide a complaint title'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide detailed complaint description'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Please select a civic category'],
      enum: {
        values: COMPLAINT_CATEGORIES,
        message: '{VALUE} is not a supported civic category',
      },
    },
    images: {
      type: [String],
      default: [],
    },
    location: {
      address: {
        type: String,
        required: [true, 'Street address or location name is required'],
        trim: true,
      },
      latitude: {
        type: Number,
        required: [true, 'Location latitude coordinate is required'],
      },
      longitude: {
        type: Number,
        required: [true, 'Location longitude coordinate is required'],
      },
      landmark: {
        type: String,
        trim: true,
        default: '',
      },
    },
    status: {
      type: String,
      enum: {
        values: COMPLAINT_STATUSES,
        message: '{VALUE} is not a valid status',
      },
      default: 'PENDING',
      index: true,
    },
    priority: {
      type: String,
      enum: {
        values: COMPLAINT_PRIORITIES,
        message: '{VALUE} is not a valid priority',
      },
      default: 'MEDIUM',
    },
    citizen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    resolutionRemarks: {
      type: String,
      default: '',
    },
    resolutionImages: {
      type: [String],
      default: [],
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save hook to generate unique complaint tracking ID (e.g. CIV-839201)
complaintSchema.pre('save', async function (next) {
  if (!this.complaintId) {
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    this.complaintId = `CIV-${randomSuffix}`;
  }
  next();
});

const Complaint = mongoose.model('Complaint', complaintSchema);
export default Complaint;
