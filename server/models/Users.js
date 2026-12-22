import mongoose from "mongoose";

// community post, saved inside the user who wrote it
const PostSchema = new mongoose.Schema({
  message: { type: String, required: true, trim: true },
  latitude: { type: Number },   // only when the user shares the live location
  longitude: { type: Number },
  createdAt: { type: Date, default: Date.now },
});

// feedback (stars + optional comment) after a booking
const FeedbackSchema = new mongoose.Schema({
  experienceId: { type: Number, required: true },
  bookingId: { type: String, required: true },
  stars: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, trim: true, default: "" },
  createdAt: { type: Date, default: Date.now },
});

// booking, saved inside the customer who made it (paid is saved after Thawani confirms)
const BookingSchema = new mongoose.Schema({
  bookingId: { type: String, required: true },
  experienceId: { type: Number, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  guests: { type: Number, required: true, min: 1 },
  total: { type: Number, required: true },       // RO, calculated by the server
  status: { type: String, enum: ["confirmed", "cancelled"], default: "confirmed" },
  paid: { type: Boolean, default: false },
  paymentSessionId: { type: String, default: "" }, // the Thawani session
  createdAt: { type: Date, default: Date.now },
});

// chat between this customer and the host of an experience (one thread per experience)
const ChatMessageSchema = new mongoose.Schema({
  from: { type: String, enum: ["customer", "host"], required: true },
  text: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now },
});
// when the host replies
const ChatSchema = new mongoose.Schema({
  experienceId: { type: Number, required: true },
  hostId: { type: Number, required: true },
  messages: { type: [ChatMessageSchema], default: [] },
  updatedAt: { type: Date, default: Date.now },
});

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,     // no two accounts with the same email
    lowercase: true,
    trim: true,
  },
  uname: {
    type: String,
    required: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  // set by the server only, never taken from the request
  role: {
    type: String,
    enum: ["customer", "admin", "host"],
    default: "customer",
  },
  // only for host accounts: which host of the app this is (1, 2 or 3)
  hostId: { type: Number },
  posts: { type: [PostSchema], default: [] },
  bookings: { type: [BookingSchema], default: [] },
  chats: { type: [ChatSchema], default: [] },
  feedback: { type: [FeedbackSchema], default: [] },
});

// database: WainDB, collection: user
const UserModel = mongoose.model("users", UserSchema, "user");

export default UserModel;
