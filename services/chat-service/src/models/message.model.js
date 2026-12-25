import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: { type: String, trim: true },
    image: { type: String }, // Cloudinary secure URL (frontend uploads directly)
  },
  { timestamps: true }
);

// Common query: full two-way conversation, newest last
messageSchema.statics.findConversation = function (userA, userB) {
  return this.find({
    $or: [
      { senderId: userA, receiverId: userB },
      { senderId: userB, receiverId: userA },
    ],
  }).sort({ createdAt: 1 });
};

const Message = mongoose.model("Message", messageSchema);
export default Message;
