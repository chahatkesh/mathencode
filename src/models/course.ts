import mongoose, { type InferSchemaType } from "mongoose";

const lineList = (maxItems: number, maxLength: number, label: string) => ({
  type: [String],
  default: [],
  validate: {
    validator(items: string[]) {
      return (
        items.length <= maxItems &&
        items.every(
          (item) => item.trim().length > 0 && item.length <= maxLength,
        )
      );
    },
    message: `${label} can have at most ${maxItems} lines, each up to ${maxLength} characters`,
  },
});

const pricingSchema = new mongoose.Schema(
  {
    listPrice: { type: Number, required: true, min: 1, max: 10000 },
    foundingPrice: { type: Number, required: true, min: 1, max: 10000 },
    instalments: { type: Number, required: true, min: 1, max: 12 },
    periodLabel: { type: String, required: true, trim: true, maxlength: 80 },
    priceNote: { type: String, required: true, trim: true, maxlength: 40 },
    foundingSeats: { type: Number, required: true, min: 1, max: 30 },
    badges: lineList(4, 40, "Price badges"),
    included: lineList(8, 140, "Included items"),
  },
  { _id: false },
);

pricingSchema.pre("validate", function () {
  if (this.foundingPrice > this.listPrice) {
    this.invalidate(
      "foundingPrice",
      "Founding price cannot be higher than the list price",
    );
  }
});

const courseSchema = new mongoose.Schema(
  {
    publicId: { type: Number, required: true, unique: true },
    slug: { type: String, trim: true, maxlength: 80 },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 300, default: "" },
    startDate: { type: Date, default: null },
    topics: {
      type: [String],
      default: [],
      validate: {
        validator(topics: string[]) {
          return (
            topics.length <= 40 &&
            topics.every(
              (topic) => topic.trim().length > 0 && topic.length <= 200,
            )
          );
        },
        message:
          "A course can have at most 40 topics, each up to 200 characters",
      },
    },
    batchSize: {
      type: Number,
      required: true,
      min: 1,
      max: 30,
      default: 5,
    },
    enrolling: { type: Boolean, default: false },
    pricing: { type: pricingSchema, default: null },
  },
  { timestamps: true },
);

courseSchema.index(
  { slug: 1 },
  { unique: true, partialFilterExpression: { slug: { $type: "string" } } },
);

export type ICourse = InferSchemaType<typeof courseSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

if (mongoose.models.Course) {
  mongoose.deleteModel("Course");
}

const Course = mongoose.model<ICourse>("Course", courseSchema);

export default Course;
