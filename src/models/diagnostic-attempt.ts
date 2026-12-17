import mongoose, { type InferSchemaType } from "mongoose";

const attemptAnswerSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    selectedIndex: { type: Number, default: null },
  },
  { _id: false },
);

const diagnosticAttemptSchema = new mongoose.Schema(
  {
    token: { type: String, required: true, unique: true },
    scope: {
      type: String,
      enum: ["common"],
      default: "common",
      required: true,
      index: true,
    },
    test: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DiagnosticTest",
      required: true,
    },
    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
      maxlength: 200,
    },
    questionIds: { type: [String], required: true },
    optionOrders: { type: mongoose.Schema.Types.Mixed, default: undefined },
    startedAt: { type: Date, required: true },
    consumed: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true },
    answers: { type: [attemptAnswerSchema] },
    scoredAt: { type: Date },
  },
  { timestamps: true },
);

diagnosticAttemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
diagnosticAttemptSchema.index(
  { email: 1 },
  {
    unique: true,
    partialFilterExpression: { email: { $type: "string", $gt: "" } },
  },
);

export type IDiagnosticAttempt = InferSchemaType<
  typeof diagnosticAttemptSchema
> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

if (mongoose.models.DiagnosticAttempt) {
  mongoose.deleteModel("DiagnosticAttempt");
}

const DiagnosticAttempt = mongoose.model<IDiagnosticAttempt>(
  "DiagnosticAttempt",
  diagnosticAttemptSchema,
);

export default DiagnosticAttempt;
