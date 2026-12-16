import mongoose from "mongoose";

export interface IWaitlistEntry {
  courseId: mongoose.Types.ObjectId;
  courseSlug: string;
  courseTitle: string;
  name: string;
  email: string;
  emailKey: string;
  contactNumber: string;
  countryCode: string;
  country: string;
  timezone: string;
  preferredTime: string;
  createdAt: Date;
  updatedAt: Date;
}

const waitlistEntrySchema = new mongoose.Schema<IWaitlistEntry>(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    courseSlug: { type: String, required: true },
    courseTitle: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    emailKey: { type: String, required: true },
    contactNumber: { type: String, required: true },
    countryCode: { type: String, required: true },
    country: { type: String, required: true },
    timezone: { type: String, required: true },
    preferredTime: { type: String, required: true },
  },
  { timestamps: true },
);

waitlistEntrySchema.index({ courseId: 1, emailKey: 1 }, { unique: true });
waitlistEntrySchema.index({ createdAt: -1 });

if (mongoose.models.WaitlistEntry) {
  mongoose.deleteModel("WaitlistEntry");
}

const WaitlistEntry = mongoose.model<IWaitlistEntry>(
  "WaitlistEntry",
  waitlistEntrySchema,
);

export default WaitlistEntry;
