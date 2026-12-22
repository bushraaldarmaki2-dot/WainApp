import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import "dotenv/config";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import UserModel from "./models/Users.js";
import { catalog, hostAccounts } from "./data/catalog.js";
import registerChatRoutes from "./routes/chat.js";

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3003;
const conStr =
  "mongodb+srv://admin:admin123@cluster0.ty93zgw.mongodb.net/WainDB?appName=Cluster0";

if (!process.env.JWT_SECRET) {
  console.log("WARNING: JWT_SECRET is missing in server/.env");
}

// ---------------------- helpers ----------------------
const serverError = (res, error) => {
  console.log(error);
  res.status(500).send({ message: "Server error" });
};

// ---------------------- AUTH ----------------------
app.get("/test-db", async (req, res) => {
  try {
    const users = await UserModel.find();
    res.send({
      message: "Database connected and working",
      totalUsers: users.length,
    });
  } catch (error) {
    serverError(res, error);
  }
});

// REGISTER
app.post("/register", async (req, res) => {
  try {
    const uname = String(req.body.uname || "").trim();
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    const phone = String(req.body.phone || "").trim();
    const password = String(req.body.password || "");

    const user = await UserModel.findOne({ email: email });
    if (user) {
      return res.status(409).send({ message: "User already exists.." });
    }

    const hpass = await bcrypt.hash(password, 10);
    // role is never read from the request, the model sets "customer"
    const newuser = new UserModel({ email, password: hpass, uname, phone });
    await newuser.save();

    res.status(201).send({ message: "User Registered" });
  } catch (error) {
    serverError(res, error);
  }
});

// LOGIN (also returns a token)
app.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    const password = String(req.body.password || "");

    const user = await UserModel.findOne({ email: email });
    if (!user) {
      return res.status(401).send({ message: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).send({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    const safeUser = user.toObject();
    delete safeUser.password;

    res.send({ user: safeUser, token: token, message: "success" });
  } catch (error) {
    serverError(res, error);
  }
  // RESET PASSWORD (customers only, email + phone must match)
});
app.put("/reset-password", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const phone = String(req.body.phone || "").trim();
    const password = String(req.body.password || "");

    if (password.length < 6 || password.length > 30) {
      return res.status(400).send({ message: "password must be 6 to 30 chars" });
    }

    const user = await UserModel.findOne({ email, phone, role: "customer" });
    if (!user) {
      return res.status(400).send({ message: "Details do not match our records" });
    }

    user.password = await bcrypt.hash(password, 10);
    await user.save();

    res.send({ message: "Password reset" }); // the form checks this exact text
  } catch (error) {
    serverError(res, error);
  }
});

// ---------------------- protect (checks the login token) ----------------------
const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) {
      return res.status(401).send({ message: "Not logged in" });
    }
    const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    const user = await UserModel.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).send({ message: "User no longer exists" });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(401).send({ message: "Invalid or expired token" });
  }
};

// ---------------------- COMMUNITY POSTS (saved inside the user) ----------------------
const toCoord = (v, limit) => {
  const n = Number(v);
  if (v === undefined || v === null || v === "" || isNaN(n) || Math.abs(n) > limit) return null;
  return n;
};

// all posts of all users, newest first
app.get("/posts", protect, async (req, res) => {
  try {
    const posts = await UserModel.aggregate([
      { $unwind: "$posts" },
      { $sort: { "posts.createdAt": -1 } },
      { $limit: 100 },
      {
        $project: {
          _id: 0,
          postId: "$posts._id",
          userId: "$_id",
          uname: 1,
          message: "$posts.message",
          latitude: "$posts.latitude",
          longitude: "$posts.longitude",
          createdAt: "$posts.createdAt",
        },
      },
    ]);
    res.send({ posts });
  } catch (error) {
    serverError(res, error);
  }
});

// add a post (the live location is optional)
app.post("/posts", protect, async (req, res) => {
  try {
    const message = String(req.body.message || "").trim();
    if (!message) {
      return res.status(400).send({ message: "write a message first" });
    }
    if (message.length > 300) {
      return res.status(400).send({ message: "message must be 300 chars or less" });
    }

    const post = { message, createdAt: new Date() };
    const lat = toCoord(req.body.latitude, 90);
    const lon = toCoord(req.body.longitude, 180);
    if (lat !== null && lon !== null) {
      post.latitude = lat;
      post.longitude = lon;
    }

    const updated = await UserModel.findByIdAndUpdate(
      req.user._id,
      { $push: { posts: post } },
      { new: true },
    );
    const saved = updated.posts[updated.posts.length - 1];

    res.status(201).send({
      post: {
        postId: saved._id,
        userId: req.user._id,
        uname: req.user.uname,
        message: saved.message,
        latitude: saved.latitude,
        longitude: saved.longitude,
        createdAt: saved.createdAt,
      },
      message: "Post added",
    });
  } catch (error) {
    serverError(res, error);
  }
});

// delete a post (its owner or an admin)
app.delete("/posts/:id", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).send({ message: "invalid post id" });
    }

    const filter =
      req.user.role === "admin"
        ? { "posts._id": req.params.id }
        : { _id: req.user._id, "posts._id": req.params.id };

    const result = await UserModel.updateOne(filter, { $pull: { posts: { _id: req.params.id } } });
    if (result.modifiedCount === 0) {
      return res.status(404).send({ message: "Post not found" });
    }
    res.send({ message: "Post deleted" });
  } catch (error) {
    serverError(res, error);
  }
});

// ---------------------- FEEDBACK (saved inside the user) ----------------------
// stars are required (1 to 5), the comment is optional
app.post("/feedback", protect, async (req, res) => {
  try {
    const experienceId = Number(req.body.experienceId);
    const bookingId = String(req.body.bookingId || "");
    const stars = Number(req.body.stars);
    const comment = String(req.body.comment || "").trim();

    if (!Number.isInteger(experienceId) || experienceId < 1) {
      return res.status(400).send({ message: "experience is required.." });
    }
    if (!bookingId) {
      return res.status(400).send({ message: "booking is required.." });
    }
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
      return res.status(400).send({ message: "choose 1 to 5 stars" });
    }
    if (comment.length > 300) {
      return res.status(400).send({ message: "comment must be 300 chars or less" });
    }

    const ownBooking = req.user.bookings.find(
      (b) => b.bookingId === bookingId && b.experienceId === experienceId,
    );
    if (!ownBooking) {
      return res.status(400).send({ message: "booking not found" });
    }

    const already = await UserModel.exists({ _id: req.user._id, "feedback.bookingId": bookingId });
    if (already) {
      return res.status(409).send({ message: "Feedback already sent for this booking" });
    }

    await UserModel.updateOne(
      { _id: req.user._id },
      { $push: { feedback: { experienceId, bookingId, stars, comment, createdAt: new Date() } } },
    );
    res.status(201).send({ message: "Thank you for your feedback" });
  } catch (error) {
    serverError(res, error);
  }
});

// average stars and number of ratings of every experience
app.get("/feedback/summary", async (req, res) => {
  try {
    const rows = await UserModel.aggregate([
      { $unwind: "$feedback" },
      {
        $group: {
          _id: "$feedback.experienceId",
          average: { $avg: "$feedback.stars" },
          count: { $sum: 1 },
        },
      },
    ]);
    const summary = rows.map((r) => ({
      experienceId: r._id,
      average: Math.round(r.average * 10) / 10,
      count: r.count,
    }));
    res.send({ summary });
  } catch (error) {
    serverError(res, error);
  }
});

// the latest feedback of one experience
app.get("/feedback/:experienceId", async (req, res) => {
  try {
    const id = Number(req.params.experienceId);
    if (!Number.isInteger(id)) {
      return res.status(400).send({ message: "invalid experience id" });
    }
    const feedback = await UserModel.aggregate([
      { $unwind: "$feedback" },
      { $match: { "feedback.experienceId": id } },
      { $sort: { "feedback.createdAt": -1 } },
      { $limit: 20 },
      {
        $project: {
          _id: 0,
          uname: 1,
          stars: "$feedback.stars",
          comment: "$feedback.comment",
          createdAt: "$feedback.createdAt",
        },
      },
    ]);
    res.send({ feedback });
  } catch (error) {
    serverError(res, error);
  }
});

// ---------------------- BOOKINGS (saved inside the customer) ----------------------
const bookingView = (b) => ({
  id: b.bookingId,
  experienceId: b.experienceId,
  date: b.date,
  time: b.time,
  guests: b.guests,
  total: b.total,
  status: b.status,
  paid: b.paid,
  createdAt: b.createdAt,
});

// confirm a booking. The server calculates the total from its own price list.
app.post("/bookings", protect, async (req, res) => {
  try {
    const exp = catalog.find((e) => e.id === Number(req.body.experienceId));
    if (!exp) return res.status(400).send({ message: "experience not found" });

    const guests = Number(req.body.guests);
    if (!Number.isInteger(guests) || guests < 1 || guests > 10) {
      return res.status(400).send({ message: "guests must be 1 to 10" });
    }

    const date = String(req.body.date || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(new Date(date))) {
      return res.status(400).send({ message: "date is required.." });
    }

    const time = String(req.body.time || "").trim();
    if (!time) return res.status(400).send({ message: "time is required.." });

    const booking = {
      bookingId: new mongoose.Types.ObjectId().toString(),
      experienceId: exp.id,
      date,
      time,
      guests,
      total: exp.price * guests,
      status: "confirmed",
      paid: false,
      createdAt: new Date(),
    };
    await UserModel.updateOne({ _id: req.user._id }, { $push: { bookings: booking } });

    res.status(201).send({ booking: bookingView(booking), message: "Booking confirmed" });
  } catch (error) {
    serverError(res, error);
  }
});

// my bookings, newest first
app.get("/bookings/mine", protect, (req, res) => {
  const bookings = [...req.user.bookings].reverse().map(bookingView);
  res.send({ bookings });
});

// bookings made on the experiences of this host (host accounts only)
app.get("/bookings/host", protect, async (req, res) => {
  try {
    if (req.user.role !== "host") {
      return res.status(403).send({ message: "Hosts only" });
    }
    const ids = catalog.filter((e) => e.hostId === req.user.hostId).map((e) => e.id);

    const bookings = await UserModel.aggregate([
      { $unwind: "$bookings" },
      { $match: { "bookings.experienceId": { $in: ids } } },
      { $sort: { "bookings.createdAt": -1 } },
      {
        $project: {
          _id: 0,
          customer: "$uname",
          id: "$bookings.bookingId",
          experienceId: "$bookings.experienceId",
          date: "$bookings.date",
          time: "$bookings.time",
          guests: "$bookings.guests",
          total: "$bookings.total",
          status: "$bookings.status",
          paid: "$bookings.paid",
        },
      },
    ]);
    res.send({ bookings });
  } catch (error) {
    serverError(res, error);
  }
});

// cancel a booking (only while it is not paid, refunds are not built)
app.patch("/bookings/:id/cancel", protect, async (req, res) => {
  try {
    const booking = req.user.bookings.find((b) => b.bookingId === req.params.id);
    if (!booking) return res.status(404).send({ message: "Booking not found" });
    if (booking.status === "cancelled") return res.status(400).send({ message: "Already cancelled" });
    if (booking.paid) return res.status(400).send({ message: "A paid booking can't be cancelled here" });

    await UserModel.updateOne(
      { _id: req.user._id, "bookings.bookingId": req.params.id },
      { $set: { "bookings.$.status": "cancelled" } },
    );
    res.send({ message: "Booking cancelled" });
  } catch (error) {
    serverError(res, error);
  }
});

// ---------------------- THAWANI PAYMENT ----------------------
// Test mode uses Thawani's public UAT keys (no real money).
const THAWANI_URL = process.env.THAWANI_URL || "https://uatcheckout.thawani.om";
const THAWANI_SECRET = process.env.THAWANI_SECRET_KEY || "rRQ26GcsZzoEhbrP2HZvLYDbn9C9et";
const THAWANI_PUBLISHABLE = process.env.THAWANI_PUBLISHABLE_KEY || "HGvTMLDssJghr9tlN9gr4DVYt0qyBy";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// 1) create a Thawani checkout session for one of my bookings
app.post("/payments/thawani", protect, async (req, res) => {
  try {
    const bookingId = String(req.body.bookingId || "");
    const booking = req.user.bookings.find((b) => b.bookingId === bookingId);

    if (!booking) return res.status(404).send({ message: "Booking not found" });
    if (booking.status !== "confirmed") return res.status(400).send({ message: "Booking is not active" });
    if (booking.paid) return res.status(400).send({ message: "Booking is already paid" });

    const exp = catalog.find((e) => e.id === booking.experienceId);
    // the amount comes from the saved booking (1 RO = 1000 baisa), never from the browser
    const baisa = Math.round(booking.total * 1000);

    const response = await fetch(THAWANI_URL + "/api/v1/checkout/session", {
      method: "POST",
      headers: { "Content-Type": "application/json", "thawani-api-key": THAWANI_SECRET },
      body: JSON.stringify({
        client_reference_id: String(req.user._id) + "-" + bookingId,
        mode: "payment",
        products: [
          {
            name: `${exp.title} (${booking.guests} ${booking.guests === 1 ? "guest" : "guests"})`,
            quantity: 1,
            unit_amount: baisa,
          },
        ],
        success_url: CLIENT_URL + "/payment/success",
        cancel_url: CLIENT_URL + "/payment/cancel",
        metadata: { userId: String(req.user._id), bookingId },
      }),
    });
    const data = await response.json();

    if (!data.success || !data.data?.session_id) {
      console.log(data);
      return res.status(502).send({ message: "Thawani could not create the payment" });
    }

    const sessionId = data.data.session_id;
    await UserModel.updateOne(
      { _id: req.user._id, "bookings.bookingId": bookingId },
      { $set: { "bookings.$.paymentSessionId": sessionId } },
    );

    res.send({
      sessionId,
      payUrl: THAWANI_URL + "/pay/" + sessionId + "?key=" + THAWANI_PUBLISHABLE,
    });
  } catch (error) {
    serverError(res, error);
  }
});

// 2) after the customer comes back: ask Thawani, then save "paid" in the database
app.get("/payments/thawani/:sessionId", protect, async (req, res) => {
  try {
    const response = await fetch(
      THAWANI_URL + "/api/v1/checkout/session/" + encodeURIComponent(req.params.sessionId),
      { headers: { "thawani-api-key": THAWANI_SECRET } },
    );
    const data = await response.json();

    if (!data.success || !data.data) {
      return res.status(404).send({ message: "Payment session not found" });
    }

    // the session must be for one of my bookings
    const [owner, bookingId] = String(data.data.client_reference_id || "").split("-");
    const booking = req.user.bookings.find((b) => b.bookingId === bookingId);
    if (owner !== String(req.user._id) || !booking || booking.paymentSessionId !== req.params.sessionId) {
      return res.status(403).send({ message: "Not allowed" });
    }

    const paid = data.data.payment_status === "paid";
    if (paid && !booking.paid) {
      await UserModel.updateOne(
        { _id: req.user._id, "bookings.bookingId": bookingId },
        { $set: { "bookings.$.paid": true } },
      );
    }

    res.send({ paid, status: data.data.payment_status, bookingId });
  } catch (error) {
    serverError(res, error);
  }
});

// admin account: username admin, password admin123 (login with admin@wain.com)
const createAdmin = async () => {
  const exists = await UserModel.findOne({ role: "admin" });
  if (exists) return;

  const hpass = await bcrypt.hash("admin123", 10);
  await UserModel.create({
    email: "admin@wain.com",
    uname: "admin",
    phone: "99999999",
    password: hpass,
    role: "admin",
  });
  console.log("Admin account created: admin@wain.com / admin123");
};

// 3 sample local host accounts (password: host123)
const createHosts = async () => {
  const hpass = await bcrypt.hash("host123", 10);
  for (const h of hostAccounts) {
    const exists = await UserModel.findOne({ email: h.email });
    if (exists) continue;
    await UserModel.create({ ...h, password: hpass, role: "host" });
    console.log("Host account created: " + h.email + " / host123");
  }
};

// chat between customers and hosts
registerChatRoutes(app, protect);

// Connect to the database first, then start listening
mongoose
  .connect(conStr)
  .then(async () => {
    console.log("Database connected..");
    await createAdmin();
    await createHosts();
    app.listen(PORT, () => {
      console.log("Server connected at port no " + PORT);
    });
  })
  .catch((err) => console.log(err));
