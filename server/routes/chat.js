import mongoose from "mongoose";
import UserModel from "../models/Users.js";
import { catalog } from "../data/catalog.js";

// Chat between a customer and the host of an experience.
// Messages are saved inside the customer (user.chats), one thread per experience.
const viewMessage = (m) => ({ from: m.from, text: m.text, createdAt: m.createdAt });

const registerChatRoutes = (app, protect) => {
  const fail = (res, error) => {
    console.log(error);
    res.status(500).send({ message: "Server error" });
  };

  // ---------- host: all the conversations on my experiences ----------
  app.get("/chats/host/inbox", protect, async (req, res) => {
    try {
      if (req.user.role !== "host") {
        return res.status(403).send({ message: "Hosts only" });
      }
      const threads = await UserModel.aggregate([
        { $unwind: "$chats" },
        { $match: { "chats.hostId": req.user.hostId } },
        { $sort: { "chats.updatedAt": -1 } },
        {
          $project: {
            _id: 0,
            customerId: "$_id",
            customer: "$uname",
            experienceId: "$chats.experienceId",
            messages: "$chats.messages",
            updatedAt: "$chats.updatedAt",
          },
        },
      ]);
      res.send({ threads });
    } catch (error) {
      fail(res, error);
    }
  });

  // ---------- host: reply to a customer ----------
  app.post("/chats/host/reply", protect, async (req, res) => {
    try {
      if (req.user.role !== "host") {
        return res.status(403).send({ message: "Hosts only" });
      }
      const customerId = String(req.body.customerId || "");
      const experienceId = Number(req.body.experienceId);
      const text = String(req.body.text || "").trim();

      if (!mongoose.isValidObjectId(customerId)) {
        return res.status(400).send({ message: "invalid customer" });
      }
      if (!text) return res.status(400).send({ message: "write a message first" });
      if (text.length > 500) return res.status(400).send({ message: "message must be 500 chars or less" });

      const message = { from: "host", text, createdAt: new Date() };
      const result = await UserModel.updateOne(
        { _id: customerId, chats: { $elemMatch: { experienceId, hostId: req.user.hostId } } },
        { $push: { "chats.$.messages": message }, $set: { "chats.$.updatedAt": new Date() } },
      );
      if (result.modifiedCount === 0) {
        return res.status(404).send({ message: "Conversation not found" });
      }
      res.status(201).send({ message: viewMessage(message) });
    } catch (error) {
      fail(res, error);
    }
  });

  // ---------- customer: my messages with the host of one experience ----------
  app.get("/chats/:experienceId", protect, (req, res) => {
    const id = Number(req.params.experienceId);
    const chat = req.user.chats.find((c) => c.experienceId === id);
    res.send({ messages: chat ? chat.messages.map(viewMessage) : [] });
  });

  // ---------- customer: send a message to the host of an experience ----------
  app.post("/chats", protect, async (req, res) => {
    try {
      if (req.user.role !== "customer") {
        return res.status(403).send({ message: "Only customers can message a host" });
      }
      const exp = catalog.find((e) => e.id === Number(req.body.experienceId));
      if (!exp) return res.status(400).send({ message: "experience not found" });

      const text = String(req.body.text || "").trim();
      if (!text) return res.status(400).send({ message: "write a message first" });
      if (text.length > 500) return res.status(400).send({ message: "message must be 500 chars or less" });

      const message = { from: "customer", text, createdAt: new Date() };
      const hasThread = req.user.chats.some((c) => c.experienceId === exp.id);

      if (hasThread) {
        await UserModel.updateOne(
          { _id: req.user._id, "chats.experienceId": exp.id },
          { $push: { "chats.$.messages": message }, $set: { "chats.$.updatedAt": new Date() } },
        );
      } else {
        await UserModel.updateOne(
          { _id: req.user._id },
          { $push: { chats: { experienceId: exp.id, hostId: exp.hostId, messages: [message], updatedAt: new Date() } } },
        );
      }
      res.status(201).send({ message: viewMessage(message) });
    } catch (error) {
      fail(res, error);
    }
  });
};

export default registerChatRoutes;
