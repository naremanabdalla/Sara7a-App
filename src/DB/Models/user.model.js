import mongoose from "mongoose";
import {
  GenderEnum,
  ProveiderEnum,
  RoleEnum,
} from "../../Utils/enums/user.enum.js";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "FirstName is Mandatory"],
      minLength: [2, "FirstName must be at least 2 characters long"],
      maxLength: [25, "FirstName must be at most 25 characters long"],
    },
    lastName: {
      type: String,
      required: [true, "LastName is Mandatory"],
      minLength: [2, "LastName must be at least 2 characters long"],
      maxLength: [25, "LastName must be at most 25 characters long"],
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: function () {
        return this.provider == ProveiderEnum.SYSTEM;
      },
    },
    DOB: Date,
    phone: String,
    gender: {
      type: Number,
      enum: Object.values(GenderEnum),
      default: GenderEnum.FEMALE,
    },
    role: {
      type: Number,
      enum: Object.values(RoleEnum),
      default: RoleEnum.USER,
    },
    provider: {
      type: Number,
      enum: Object.values(ProveiderEnum),
      default: ProveiderEnum.SYSTEM,
    },
    confirmEmail: Date,
    confirmEmailOTP: String,
    confirmEmailOTPExpiresAt: Date,
    forgetPasswordOTP: String,
    profilePic: String,
    coverPic: [String],
    freezedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    freezedAt: Date,
    freezedByRole: {
      type: Number,
      enum: Object.values(RoleEnum),
    },
    restoredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    restoredAt: Date,
    changeCredentialsTime: Date,
  },
  {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
  },
);

userSchema
  .virtual("username")
  .set(function (value) {
    const [firstName, lastName] = value?.split(" ") || [];
    this.set({ firstName, lastName });
  })
  .get(function () {
    return this.firstName + " " + this.lastName;
  });
const UserModel = mongoose.model("User", userSchema);
export default UserModel;
