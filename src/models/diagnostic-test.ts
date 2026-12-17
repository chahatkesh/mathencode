import mongoose, { type InferSchemaType } from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    code: { type: String, default: "", trim: true, maxlength: 20 },
    topic: { type: String, default: "", trim: true, maxlength: 80 },
    difficulty: {
      type: String,
      enum: ["", "Easy", "Medium", "Hard"],
      default: "",
    },
    prompt: { type: String, default: "", maxlength: 2000 },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (options: string[]) => options.length === 4,
        message: "Each question needs four options",
      },
    },
    correctIndex: { type: Number, required: true, min: 0, max: 3 },
    explanation: { type: String, default: "", maxlength: 2000 },
  },
  { _id: true },
);

const diagnosticTestSchema = new mongoose.Schema(
  {
    scope: {
      type: String,
      enum: ["common"],
      default: "common",
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    instructions: { type: [String], default: [] },
    timeLimitMinutes: { type: Number, min: 1, max: 180 },
    questionsPerAttempt: { type: Number, min: 1, max: 80 },
    paper: {
      type: [
        new mongoose.Schema(
          {
            topic: { type: String, required: true, trim: true, maxlength: 80 },
            difficulty: {
              type: String,
              enum: ["Easy", "Medium", "Hard"],
              required: true,
            },
            count: { type: Number, required: true, min: 1, max: 40 },
          },
          { _id: false },
        ),
      ],
      default: undefined,
    },
    published: { type: Boolean, default: false, index: true },
    questions: { type: [questionSchema], default: [] },
  },
  { timestamps: true },
);

export type IDiagnosticQuestion = InferSchemaType<typeof questionSchema> & {
  _id: mongoose.Types.ObjectId;
};

export type IDiagnosticTest = InferSchemaType<typeof diagnosticTestSchema> & {
  _id: mongoose.Types.ObjectId;
  questions: IDiagnosticQuestion[];
  createdAt: Date;
  updatedAt: Date;
};

diagnosticTestSchema.index(
  { scope: 1 },
  { unique: true, partialFilterExpression: { scope: "common" } },
);

if (mongoose.models.DiagnosticTest) {
  mongoose.deleteModel("DiagnosticTest");
}

const DiagnosticTest = mongoose.model<IDiagnosticTest>(
  "DiagnosticTest",
  diagnosticTestSchema,
);

export default DiagnosticTest;
