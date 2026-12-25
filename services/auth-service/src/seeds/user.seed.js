import dotenv from "dotenv";
dotenv.config();

import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/user.model.js";
import logger from "../config/logger.js";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27018/authdb";
const SEED_PASSWORD = "Seed@123456";

const seedUsers = [
  { email: "emma.thompson@example.com",     fullName: "Emma Thompson",     profilePic: "https://randomuser.me/api/portraits/women/1.jpg" },
  { email: "olivia.miller@example.com",     fullName: "Olivia Miller",     profilePic: "https://randomuser.me/api/portraits/women/2.jpg" },
  { email: "sophia.davis@example.com",      fullName: "Sophia Davis",      profilePic: "https://randomuser.me/api/portraits/women/3.jpg" },
  { email: "ava.wilson@example.com",        fullName: "Ava Wilson",        profilePic: "https://randomuser.me/api/portraits/women/4.jpg" },
  { email: "isabella.brown@example.com",    fullName: "Isabella Brown",    profilePic: "https://randomuser.me/api/portraits/women/5.jpg" },
  { email: "mia.johnson@example.com",       fullName: "Mia Johnson",       profilePic: "https://randomuser.me/api/portraits/women/6.jpg" },
  { email: "charlotte.williams@example.com",fullName: "Charlotte Williams",profilePic: "https://randomuser.me/api/portraits/women/7.jpg" },
  { email: "amelia.garcia@example.com",     fullName: "Amelia Garcia",     profilePic: "https://randomuser.me/api/portraits/women/8.jpg" },
  { email: "james.anderson@example.com",    fullName: "James Anderson",    profilePic: "https://randomuser.me/api/portraits/men/1.jpg" },
  { email: "william.clark@example.com",     fullName: "William Clark",     profilePic: "https://randomuser.me/api/portraits/men/2.jpg" },
  { email: "benjamin.taylor@example.com",   fullName: "Benjamin Taylor",   profilePic: "https://randomuser.me/api/portraits/men/3.jpg" },
  { email: "lucas.moore@example.com",       fullName: "Lucas Moore",       profilePic: "https://randomuser.me/api/portraits/men/4.jpg" },
  { email: "henry.jackson@example.com",     fullName: "Henry Jackson",     profilePic: "https://randomuser.me/api/portraits/men/5.jpg" },
  { email: "alexander.martin@example.com",  fullName: "Alexander Martin",  profilePic: "https://randomuser.me/api/portraits/men/6.jpg" },
  { email: "daniel.rodriguez@example.com",  fullName: "Daniel Rodriguez",  profilePic: "https://randomuser.me/api/portraits/men/7.jpg" },
];

async function run() {
  await mongoose.connect(MONGODB_URI);

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(SEED_PASSWORD, salt);

  let inserted = 0;
  let skipped = 0;

  for (const u of seedUsers) {
    const exists = await User.findOne({ email: u.email });
    if (exists) { skipped++; continue; }
    await User.create({ ...u, password: hashedPassword });
    inserted++;
  }

  logger.info("Auth-service seed complete", {
    event: "db_seeded",
    inserted,
    skipped,
    note: `Login password: ${SEED_PASSWORD}`,
  });

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  logger.error("Seed failed", { error: err.message });
  process.exit(1);
});
