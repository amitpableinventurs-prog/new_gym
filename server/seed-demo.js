// Fill the database with realistic demo data so every page has something to show:
// sport types, trainers, ~50 members with payment history, 6 weeks of attendance,
// weekly classes plus a few one-off events, and shop products.
//
// Safe to run again: it refreshes its own demo entries (dates are rebuilt around today)
// and never touches anything you entered yourself.
//
// Usage (in the server folder, after `npm run seed`):
//   npm run seed:demo            add or refresh the demo data
//   npm run seed:demo -- --clear remove the demo data only
require("dotenv").config();
const mongoose = require("mongoose");
const db = require("./src/api/models/auth");
const Member = require("./src/api/models/members");
const Trainer = require("./src/api/models/trainers");
const SportType = require("./src/api/models/sportTypes");
const Payment = require("./src/api/models/payments");
const Product = require("./src/api/models/products");
const Schedule = require("./src/api/models/schedule");
const Attendance = require("./src/api/models/attendance");
const Notification = require("./src/api/models/notifications");
const { dayString } = require("./src/api/services/memberStatus");
const { syncExpiredMemberships } = require("./src/api/services/membershipNotifications");

// ------------------------------------------------------------------ demo content

// price = monthly fee in DHS (only used to work out payment amounts)
const SPORTS = [
  { name: "Bodybuilding", price: 200, weight: 30, description: "Free weights and machines with a personal programme from our coaches." },
  { name: "CrossFit", price: 300, weight: 15, description: "High-intensity functional training in small coached groups." },
  { name: "Boxing", price: 250, weight: 12, description: "Technique, pad work and conditioning for all levels." },
  { name: "Yoga", price: 220, weight: 12, description: "Flexibility, balance and breathing, from gentle flow to power yoga." },
  { name: "Zumba", price: 180, weight: 12, description: "Dance-fitness classes set to Latin and world music." },
  { name: "Spinning", price: 200, weight: 10, description: "Indoor cycling intervals to build endurance and burn calories." },
  { name: "Karate", price: 230, weight: 9, description: "Traditional karate for kids and adults, with belt grading every term." },
];

const TRAINERS = [
  { key: "youssef", firstName: "Youssef", lastName: "El Amrani", gender: "male", sports: ["Bodybuilding", "CrossFit"] },
  { key: "salma", firstName: "Salma", lastName: "Benali", gender: "female", sports: ["Yoga", "Zumba"] },
  { key: "karim", firstName: "Karim", lastName: "Tazi", gender: "male", sports: ["Boxing"] },
  { key: "nadia", firstName: "Nadia", lastName: "Ouazzani", gender: "female", sports: ["Zumba", "Spinning"] },
  { key: "hamza", firstName: "Hamza", lastName: "Chraibi", gender: "male", sports: ["CrossFit", "Spinning"] },
  { key: "imane", firstName: "Imane", lastName: "Lahlou", gender: "female", sports: ["Yoga"] },
  { key: "mehdi", firstName: "Mehdi", lastName: "Berrada", gender: "male", sports: ["Bodybuilding"] },
  { key: "rachid", firstName: "Rachid", lastName: "Alaoui", gender: "male", sports: ["Karate", "Boxing"] },
];
const TRAINER_EMAIL_DOMAIN = "pocketgym.demo";
const trainerEmail = (t) => `${t.firstName}.${t.lastName}`.toLowerCase().replace(/\s+/g, "") + `@${TRAINER_EMAIL_DOMAIN}`;

const MEMBER_NAMES = [
  ["Adam", "Bennani", "male"], ["Sara", "Alaoui", "female"], ["Omar", "Idrissi", "male"], ["Yasmine", "Berrada", "female"],
  ["Ayoub", "Fassi", "male"], ["Meryem", "Tazi", "female"], ["Anas", "Kettani", "male"], ["Hiba", "Chraibi", "female"],
  ["Ilyas", "Sebti", "male"], ["Kenza", "Lahlou", "female"], ["Reda", "Bouzid", "male"], ["Rania", "El Fassi", "female"],
  ["Zakaria", "Haddad", "male"], ["Chaimae", "Bennis", "female"], ["Amine", "Naciri", "male"], ["Oumaima", "Benslimane", "female"],
  ["Soufiane", "Amrani", "male"], ["Salma", "Raji", "female"], ["Hicham", "Benjelloun", "male"], ["Fatima Zahra", "Mernissi", "female"],
  ["Mohamed", "Ziani", "male"], ["Aya", "Touimi", "female"], ["Othmane", "Squalli", "male"], ["Ghita", "Sefrioui", "female"],
  ["Yassine", "Mansouri", "male"], ["Nour", "Ait Taleb", "female"], ["Badr", "Cherkaoui", "male"], ["Khadija", "Bouazza", "female"],
  ["Walid", "Lamrani", "male"], ["Houda", "Ennaji", "female"], ["Ismail", "Bakkali", "male"], ["Laila", "Skalli", "female"],
  ["Nabil", "Rami", "male"], ["Imane", "Marzouk", "female"], ["Tarik", "Filali", "male"], ["Zineb", "Kadiri", "female"],
  ["Khalid", "Benkirane", "male"], ["Asmae", "Hajji", "female"], ["Achraf", "Ghali", "male"], ["Siham", "Ouali", "female"],
  ["Samir", "Belhaj", "male"], ["Btissam", "Rahmouni", "female"], ["Mounir", "Kabbaj", "male"], ["Hajar", "Lazrak", "female"],
  ["Driss", "Alami", "male"], ["Malak", "Benmoussa", "female"], ["Adil", "Saadi", "male"], ["Dounia", "Hakimi", "female"],
];
// Fixed national ID per demo member: this is how the script recognises its own members later
const CIN_PREFIXES = ["BK", "BE", "AB", "BJ", "BH", "CD", "EE", "JA", "K", "G"];
const memberCin = (i) => `${CIN_PREFIXES[i % CIN_PREFIXES.length]}${100000 + (((i + 1) * 104729) % 900000)}`;
const trainerCin = (i) => `${CIN_PREFIXES[(i + 3) % CIN_PREFIXES.length]}${100000 + (((i + 101) * 7919) % 900000)}`;
const DEMO_CINS = MEMBER_NAMES.map((_, i) => memberCin(i));

const WEEKLY_CLASSES = [
  { title: "Spinning Express", sport: "Spinning", trainer: "nadia", days: [1, 3, 5], from: "07:00", to: "07:45" },
  { title: "Morning Yoga", sport: "Yoga", trainer: "salma", days: [1, 3, 5], from: "08:00", to: "09:00" },
  { title: "Strength Coaching", sport: "Bodybuilding", trainer: "mehdi", days: [1, 2, 3, 4, 5], from: "12:00", to: "13:30" },
  { title: "Kids Karate", sport: "Karate", trainer: "rachid", days: [3, 6], from: "16:00", to: "17:00" },
  { title: "Zumba Party", sport: "Zumba", trainer: "nadia", days: [2, 4], from: "17:30", to: "18:30" },
  { title: "CrossFit WOD", sport: "CrossFit", trainer: "hamza", days: [2, 4], from: "18:30", to: "19:30" },
  { title: "Boxing Fundamentals", sport: "Boxing", trainer: "karim", days: [1, 3], from: "19:00", to: "20:30" },
  { title: "Weekend Bootcamp", sport: "CrossFit", trainer: "youssef", days: [6], from: "10:00", to: "11:00" },
  { title: "Sunday Stretch & Yoga", sport: "Yoga", trainer: "imane", days: [0], from: "10:00", to: "11:00" },
];
// One-off events, placed relative to today when the script runs
const EVENTS = [
  { title: "Open Day: free trial classes", allDay: true, inDays: (now) => ((6 - now.getDay() + 7) % 7) || 7 },
  { title: "Nutrition Workshop", sport: "Bodybuilding", trainer: "mehdi", inDays: () => 5, from: "18:00", to: "19:30" },
  { title: "Boxing Sparring Night", sport: "Boxing", trainer: "karim", inDays: () => 10, from: "19:00", to: "21:00" },
];
const DEMO_TITLES = [...WEEKLY_CLASSES, ...EVENTS].map((c) => c.title);

const C = { black: "#000000", white: "#FFFFFF", grey: "#919EAB", red: "#FF4842", blue: "#1890FF", green: "#00AB55", yellow: "#FFC107", pink: "#FF6B9D" };
const PRODUCTS = [
  { productName: "Pocket Gym Training T-shirt", category: "Apparel", gender: "Unisex", ourPrice: 149, originalPrice: 199, qteStock: 40, colors: [C.black, C.white, C.green] },
  { productName: "Seamless Leggings", category: "Apparel", gender: "Women", ourPrice: 249, originalPrice: 299, qteStock: 18, colors: [C.black, C.grey, C.pink] },
  { productName: "Training Shorts", category: "Apparel", gender: "Men", ourPrice: 179, qteStock: 25, colors: [C.black, C.blue] },
  { productName: "Hooded Sweatshirt", category: "Apparel", gender: "Unisex", ourPrice: 349, originalPrice: 420, qteStock: 9, colors: [C.black, C.grey] },
  { productName: "Kids Sports T-shirt", category: "Apparel", gender: "Kids", ourPrice: 99, qteStock: 12, colors: [C.yellow, C.blue] },
  { productName: "Cross-training Shoes", category: "Shoes", gender: "Men", ourPrice: 899, originalPrice: 1099, qteStock: 6, colors: [C.black, C.red] },
  { productName: "Running Shoes", category: "Shoes", gender: "Women", ourPrice: 799, qteStock: 0, colors: [C.white, C.pink] },
  { productName: "Shaker Bottle 700 ml", category: "Accessories", gender: "Unisex", ourPrice: 69, qteStock: 60, colors: [C.black, C.green, C.blue] },
  { productName: "Lifting Gloves", category: "Accessories", gender: "Unisex", ourPrice: 129, qteStock: 22, colors: [C.black] },
  { productName: "Microfibre Gym Towel", category: "Accessories", gender: "Unisex", ourPrice: 59, qteStock: 35, colors: [C.grey, C.blue] },
  { productName: "Whey Protein 2 kg", category: "Supplements", gender: "Unisex", ourPrice: 649, originalPrice: 720, qteStock: 11, colors: [C.black] },
  { productName: "Creatine Monohydrate 300 g", category: "Supplements", gender: "Unisex", ourPrice: 249, qteStock: 14, colors: [C.white] },
  { productName: "Resistance Bands Set", category: "Equipment", gender: "Unisex", ourPrice: 199, qteStock: 3, colors: [C.red, C.yellow, C.green] },
  { productName: "Speed Jump Rope", category: "Equipment", gender: "Unisex", ourPrice: 89, qteStock: 30, colors: [C.black] },
];

// ------------------------------------------------------------------ helpers

// Seeded random numbers: the same names, phones and histories on every run
function mulberry32(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20261126);
const int = (min, max) => min + Math.floor(rng() * (max - min + 1));
const pick = (list) => list[Math.floor(rng() * list.length)];
const weighted = (list) => {
  let r = rng() * list.reduce((sum, x) => sum + x.weight, 0);
  return list.find((x) => (r -= x.weight) < 0) || list[list.length - 1];
};
const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, date.getHours(), date.getMinutes());
const addMonths = (date, months) => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
};
const atTime = (date, hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, m);
};
const phone = () => Number(`212${pick(["6", "7"])}${int(10000000, 99999999)}`);
const birthday = (minAge, maxAge) => new Date(new Date().getFullYear() - int(minAge, maxAge), int(0, 11), int(1, 28));
const roundTo10 = (n) => Math.round(n / 10) * 10;
const DISCOUNT = { 1: 1, 3: 0.95, 6: 0.9, 12: 0.85 };

// ------------------------------------------------------------------ clear

async function findDemoSports() {
  return SportType.find({ $or: SPORTS.map((s) => ({ name: s.name, description: s.description })) });
}

async function clearDemoMembers() {
  const members = await Member.find({ cin: { $in: DEMO_CINS } }, "_id");
  const ids = members.map((m) => m._id);
  await Promise.all([
    Payment.deleteMany({ member: { $in: ids } }),
    Attendance.deleteMany({ member: { $in: ids } }),
    Notification.deleteMany({ member: { $in: ids } }),
  ]);
  await Member.deleteMany({ _id: { $in: ids } });
  return ids.length;
}

async function clearDemoSchedules(trainerIds, sportIds) {
  const { deletedCount } = await Schedule.deleteMany({
    title: { $in: DEMO_TITLES },
    $or: [
      { trainer: { $in: trainerIds } },
      { sportType: { $in: sportIds } },
      { trainer: null, sportType: null },
    ],
  });
  return deletedCount;
}

async function clearAll() {
  const sports = await findDemoSports();
  const trainers = await Trainer.find({ email: { $regex: `@${TRAINER_EMAIL_DOMAIN.replace(".", "\\.")}$` } }, "_id");
  const members = await clearDemoMembers();
  const schedules = await clearDemoSchedules(trainers.map((t) => t._id), sports.map((s) => s._id));
  // one by one so the model hooks also unlink them everywhere, as deleting from the app does
  for (const t of trainers) await Trainer.findByIdAndDelete(t._id);
  for (const s of sports) await SportType.findByIdAndDelete(s._id);
  const { deletedCount: products } = await Product.deleteMany({ $or: PRODUCTS.map((p) => ({ productName: p.productName, category: p.category })) });
  console.log(`Removed demo data: ${members} members, ${trainers.length} trainers, ${sports.length} sport types, ${schedules} classes, ${products} products`);
}

// ------------------------------------------------------------------ seed

async function seed() {
  const now = new Date();
  const admin = await db.user.findOne({ roles: (await db.role.findOne({ name: "admin" }))?._id }) || (await db.user.findOne());

  // sport types, trainers and products keep their ids between runs (updated in place)
  const sportByName = {};
  for (const s of SPORTS) {
    sportByName[s.name] = await SportType.findOneAndUpdate(
      { name: s.name, description: s.description },
      { $set: { name: s.name, description: s.description } },
      { upsert: true, new: true }
    );
  }

  const trainerByKey = {};
  for (const [i, t] of TRAINERS.entries()) {
    trainerByKey[t.key] = await Trainer.findOneAndUpdate(
      { email: trainerEmail(t) },
      {
        $set: {
          firstName: t.firstName,
          lastName: t.lastName,
          email: trainerEmail(t),
          gender: t.gender,
          birthday: birthday(24, 48),
          phoneNumber: phone(),
          cin: trainerCin(i),
          isActive: true,
          sportTypes: t.sports.map((name) => sportByName[name]._id),
        },
      },
      { upsert: true, new: true, runValidators: true }
    );
  }

  for (const p of PRODUCTS) {
    await Product.updateOne({ productName: p.productName, category: p.category }, { $set: p }, { upsert: true, runValidators: true });
  }

  // members, their payments and visits are rebuilt around today's date
  await clearDemoMembers();

  const memberDocs = MEMBER_NAMES.map(([firstName, lastName, gender], i) => {
    // a handful joined in the last month, the rest over the past ~14 months
    const daysAgo = i < 6 ? int(1, 28) : int(30, 430);
    const createdAt = addDays(new Date(now.getFullYear(), now.getMonth(), now.getDate(), int(9, 20), int(0, 59)), -daysAgo);
    return { firstName, lastName, gender, cin: memberCin(i), phoneNumber: phone(), birthday: birthday(16, 55), createdAt, isActive: true, hasPaid: true };
  });
  const members = await Member.insertMany(memberDocs);

  // Payment history per member and sport: join and pay, then renew until today or let it lapse
  const payments = [];
  const owes = new Set();
  members.forEach((member) => {
    const first = weighted(SPORTS);
    const sports = rng() < 0.2 ? [first, weighted(SPORTS.filter((s) => s !== first))] : [first];
    sports.forEach((sport, n) => {
      let date = addDays(member.createdAt, n === 0 ? 0 : int(10, 60));
      const chain = [];
      while (date <= now && chain.length < 16) {
        const months = pick([1, 1, 1, 1, 3, 3, 6, 12]);
        chain.push({ member: member._id, sportType: sportByName[sport.name]._id, months, amount: roundTo10(sport.price * months * DISCOUNT[months]), credit: 0, date });
        const ends = addMonths(date, months);
        if (ends > now || rng() < 0.18) break; // still running, or the member stopped coming
        date = addDays(ends, int(0, 4));
      }
      // some members still owe part of their latest payment
      const last = chain[chain.length - 1];
      if (last && rng() < 0.16) {
        last.credit = roundTo10(last.amount * pick([0.3, 0.5]));
        last.amount -= last.credit;
        owes.add(String(member._id));
      }
      payments.push(...chain);
    });
  });
  await Payment.insertMany(payments);
  if (owes.size) await Member.updateMany({ _id: { $in: [...owes] } }, { $set: { hasPaid: false } });

  // Attendance for the last 6 weeks: members come while their membership is running
  const byMember = new Map();
  payments.forEach((p) => {
    const key = String(p.member);
    if (!byMember.has(key)) byMember.set(key, []);
    byMember.get(key).push([p.date, addMonths(p.date, p.months)]);
  });
  const visits = [];
  members.forEach((member) => {
    const habit = 0.15 + rng() * 0.4; // how often this member trains
    const slot = pick(["morning", "noon", "evening", "evening"]);
    for (let back = 41; back >= 0; back -= 1) {
      const day = addDays(new Date(now.getFullYear(), now.getMonth(), now.getDate()), -back);
      const dayEnd = addDays(day, 1);
      const covered = (byMember.get(String(member._id)) || []).some(([from, to]) => from < dayEnd && to > day);
      const weekendFactor = [0.35, 1, 1, 1, 1, 0.9, 0.6][day.getDay()];
      if (member.createdAt < dayEnd && covered && rng() < habit * weekendFactor) {
        const hour = { morning: int(6, 9), noon: int(12, 13), evening: int(17, 20) }[slot];
        const checkIn = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, int(0, 59));
        const checkOut = new Date(checkIn.getTime() + int(50, 120) * 60000);
        if (checkIn <= now) {
          visits.push({
            member: member._id,
            date: dayString(day),
            checkIn,
            checkOut: checkOut <= now ? checkOut : undefined, // still in the gym
            recordedBy: admin?._id,
          });
        }
      }
    }
  });
  await Attendance.insertMany(visits);

  // Weekly classes and upcoming one-off events
  await clearDemoSchedules(Object.values(trainerByKey).map((t) => t._id), Object.values(sportByName).map((s) => s._id));
  const schedules = [
    ...WEEKLY_CLASSES.map((c) => ({
      title: c.title,
      sportType: sportByName[c.sport]._id,
      trainer: trainerByKey[c.trainer]._id,
      start: "",
      end: "",
      startTime: `${c.from}:00`,
      endTime: `${c.to}:00`,
      daysOfWeek: c.days,
    })),
    ...EVENTS.map((e) => {
      const day = addDays(new Date(now.getFullYear(), now.getMonth(), now.getDate()), e.inDays(now));
      const base = {
        title: e.title,
        sportType: e.sport ? sportByName[e.sport]._id : undefined,
        trainer: e.trainer ? trainerByKey[e.trainer]._id : undefined,
        startTime: "",
        endTime: "",
        daysOfWeek: [],
      };
      return e.allDay
        ? { ...base, start: dayString(day), end: "" }
        : { ...base, start: atTime(day, e.from).toISOString(), end: atTime(day, e.to).toISOString() };
    }),
  ];
  await Schedule.insertMany(schedules);

  // expired memberships and unpaid credit show up as notifications, as they would on the dashboard
  await syncExpiredMemberships();

  const active = members.filter((m) => (byMember.get(String(m._id)) || []).some(([, to]) => to > now)).length;
  const today = visits.filter((v) => v.date === dayString(now));
  console.log(`Sport types: ${SPORTS.length}   Trainers: ${TRAINERS.length}   Products: ${PRODUCTS.length}   Classes: ${schedules.length}`);
  console.log(`Members: ${members.length} (${active} with a running membership, ${owes.size} owing money)`);
  console.log(`Payments: ${payments.length}   Attendance records: ${visits.length} (${today.length} today, ${today.filter((v) => !v.checkOut).length} still in the gym)`);
}

// ------------------------------------------------------------------ main

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to "${mongoose.connection.name}"`);
  if (process.argv.includes("--clear")) await clearAll();
  else await seed();
  await mongoose.disconnect();
})().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
