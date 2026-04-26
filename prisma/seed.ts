import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const url = process.env.DATABASE_URL ?? "file:./dev.db";
const filename = url.startsWith("file:") ? url.replace(/^file:/, "") : url;
const adapter = new PrismaBetterSqlite3({ url: `file:${filename}` });
const db = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding...");

  // Users
  const adminPwd = await bcrypt.hash("admin123", 10);
  const memberPwd = await bcrypt.hash("member123", 10);

  const admin = await db.user.upsert({
    where: { email: "admin@firedept.local" },
    update: {},
    create: {
      email: "admin@firedept.local",
      name: "Chief Admin",
      passwordHash: adminPwd,
      role: "admin",
    },
  });

  const member = await db.user.upsert({
    where: { email: "member@firedept.local" },
    update: {},
    create: {
      email: "member@firedept.local",
      name: "Sam Firefighter",
      passwordHash: memberPwd,
      role: "member",
    },
  });

  // Categories
  const categoryNames = [
    "Medical Supplies",
    "PPE",
    "Tools",
    "SCBA",
    "Hose & Nozzles",
    "Hazmat",
    "Rescue Equipment",
    "Cleaning",
  ];
  const categories = await Promise.all(
    categoryNames.map((name) =>
      db.category.upsert({ where: { name }, update: {}, create: { name } }),
    ),
  );
  const catByName = Object.fromEntries(categories.map((c) => [c.name, c]));

  // Locations
  const locationDefs = [
    { name: "Main Bay", notes: "Primary apparatus floor" },
    { name: "Engine 1", notes: "Pumper truck" },
    { name: "Engine 2", notes: "Backup pumper" },
    { name: "Ladder 1", notes: "Aerial ladder truck" },
    { name: "Rescue 1", notes: "Heavy rescue" },
    { name: "Medical Storage", notes: "Climate-controlled medical room" },
    { name: "Hazmat Locker", notes: "Locked hazmat cabinet" },
    { name: "PPE Room", notes: "Turnout gear room" },
  ];
  const locations = await Promise.all(
    locationDefs.map((l) =>
      db.location.upsert({
        where: { name: l.name },
        update: { notes: l.notes },
        create: l,
      }),
    ),
  );
  const locByName = Object.fromEntries(locations.map((l) => [l.name, l]));

  // Items — representative fire dept inventory
  const today = new Date();
  const addMonths = (n: number) => {
    const d = new Date(today);
    d.setMonth(d.getMonth() + n);
    return d;
  };

  const items = [
    // Medical
    { sku: "MED-001", name: "Adult Bag-Valve Mask", category: "Medical Supplies", location: "Medical Storage", quantity: 6, minQuantity: 4, expiryMonths: 36 },
    { sku: "MED-002", name: "Pediatric BVM", category: "Medical Supplies", location: "Medical Storage", quantity: 4, minQuantity: 2 },
    { sku: "MED-003", name: "Trauma Dressing 5x9", category: "Medical Supplies", location: "Engine 1", quantity: 24, minQuantity: 12, expiryMonths: 24, unit: "each" },
    { sku: "MED-004", name: "Trauma Dressing 5x9", category: "Medical Supplies", location: "Engine 2", quantity: 18, minQuantity: 12, expiryMonths: 18 },
    { sku: "MED-005", name: "Saline IV 1000ml", category: "Medical Supplies", location: "Medical Storage", quantity: 12, minQuantity: 20, expiryMonths: 6 },
    { sku: "MED-006", name: "Epinephrine Auto-Injector", category: "Medical Supplies", location: "Engine 1", quantity: 3, minQuantity: 4, expiryMonths: 4 },
    { sku: "MED-007", name: "Naloxone 4mg Nasal", category: "Medical Supplies", location: "Engine 1", quantity: 6, minQuantity: 4, expiryMonths: 14 },
    { sku: "MED-008", name: "Nitrile Gloves Large", category: "Medical Supplies", location: "Main Bay", quantity: 8, minQuantity: 10, unit: "box", expiryMonths: 30 },
    { sku: "MED-009", name: "Burn Sheet Sterile", category: "Medical Supplies", location: "Rescue 1", quantity: 4, minQuantity: 2, expiryMonths: 36 },
    { sku: "MED-010", name: "Cervical Collar Adult", category: "Medical Supplies", location: "Engine 1", quantity: 6, minQuantity: 4 },
    // PPE
    { sku: "PPE-001", name: "Turnout Coat Size L", category: "PPE", location: "PPE Room", quantity: 8, minQuantity: 4 },
    { sku: "PPE-002", name: "Turnout Pants Size L", category: "PPE", location: "PPE Room", quantity: 8, minQuantity: 4 },
    { sku: "PPE-003", name: "Structural Helmet", category: "PPE", location: "PPE Room", quantity: 12, minQuantity: 6 },
    { sku: "PPE-004", name: "Nomex Hood", category: "PPE", location: "PPE Room", quantity: 18, minQuantity: 12 },
    { sku: "PPE-005", name: "Structural Gloves L", category: "PPE", location: "PPE Room", quantity: 14, minQuantity: 10, unit: "pair" },
    { sku: "PPE-006", name: "Wildland Gloves", category: "PPE", location: "PPE Room", quantity: 6, minQuantity: 8, unit: "pair" },
    { sku: "PPE-007", name: "Safety Goggles", category: "PPE", location: "Main Bay", quantity: 22, minQuantity: 10 },
    // SCBA
    { sku: "SCBA-001", name: "SCBA Cylinder 4500psi", category: "SCBA", location: "Main Bay", quantity: 10, minQuantity: 6, expiryMonths: 60 },
    { sku: "SCBA-002", name: "SCBA Cylinder 4500psi (Spare)", category: "SCBA", location: "Engine 1", quantity: 4, minQuantity: 4, expiryMonths: 48 },
    { sku: "SCBA-003", name: "SCBA Mask Medium", category: "SCBA", location: "Main Bay", quantity: 8, minQuantity: 6 },
    { sku: "SCBA-004", name: "SCBA Mask Large", category: "SCBA", location: "Main Bay", quantity: 8, minQuantity: 6 },
    // Hose
    { sku: "HOSE-001", name: '1.75" Attack Hose 50ft', category: "Hose & Nozzles", location: "Engine 1", quantity: 8, minQuantity: 6 },
    { sku: "HOSE-002", name: '2.5" Supply Hose 50ft', category: "Hose & Nozzles", location: "Engine 2", quantity: 6, minQuantity: 4 },
    { sku: "HOSE-003", name: '5" LDH Supply 100ft', category: "Hose & Nozzles", location: "Engine 1", quantity: 4, minQuantity: 4 },
    { sku: "HOSE-004", name: "Smooth Bore Nozzle", category: "Hose & Nozzles", location: "Engine 1", quantity: 3, minQuantity: 2 },
    { sku: "HOSE-005", name: "Combination Nozzle", category: "Hose & Nozzles", location: "Engine 2", quantity: 4, minQuantity: 2 },
    // Tools
    { sku: "TOOL-001", name: "Halligan Bar 30in", category: "Tools", location: "Engine 1", quantity: 2, minQuantity: 2 },
    { sku: "TOOL-002", name: "Flathead Axe 8lb", category: "Tools", location: "Engine 1", quantity: 2, minQuantity: 2 },
    { sku: "TOOL-003", name: "Pike Pole 6ft", category: "Tools", location: "Ladder 1", quantity: 4, minQuantity: 2 },
    { sku: "TOOL-004", name: "Bolt Cutters 24in", category: "Tools", location: "Rescue 1", quantity: 1, minQuantity: 1 },
    { sku: "TOOL-005", name: "K-12 Saw Blades", category: "Tools", location: "Main Bay", quantity: 6, minQuantity: 4 },
    // Hazmat
    { sku: "HAZ-001", name: "Absorbent Pad", category: "Hazmat", location: "Hazmat Locker", quantity: 30, minQuantity: 20, unit: "each" },
    { sku: "HAZ-002", name: "Spill Containment Boom 4ft", category: "Hazmat", location: "Hazmat Locker", quantity: 4, minQuantity: 6 },
    { sku: "HAZ-003", name: "Level B Suit Large", category: "Hazmat", location: "Hazmat Locker", quantity: 4, minQuantity: 2, expiryMonths: 24 },
    { sku: "HAZ-004", name: "Decon Solution 5gal", category: "Hazmat", location: "Hazmat Locker", quantity: 2, minQuantity: 2, expiryMonths: 12 },
    // Rescue
    { sku: "RES-001", name: "Hydraulic Cutter", category: "Rescue Equipment", location: "Rescue 1", quantity: 1, minQuantity: 1 },
    { sku: "RES-002", name: "Hydraulic Spreader", category: "Rescue Equipment", location: "Rescue 1", quantity: 1, minQuantity: 1 },
    { sku: "RES-003", name: "Ram 36in", category: "Rescue Equipment", location: "Rescue 1", quantity: 1, minQuantity: 1 },
    { sku: "RES-004", name: "Cribbing Block 4x4x18", category: "Rescue Equipment", location: "Rescue 1", quantity: 16, minQuantity: 12 },
    { sku: "RES-005", name: "Rope 200ft Static", category: "Rescue Equipment", location: "Ladder 1", quantity: 2, minQuantity: 2, expiryMonths: 60 },
    // Cleaning
    { sku: "CLN-001", name: "Disinfectant Spray", category: "Cleaning", location: "Main Bay", quantity: 6, minQuantity: 6, unit: "bottle", expiryMonths: 18 },
    { sku: "CLN-002", name: "PPE Wipes Bulk", category: "Cleaning", location: "PPE Room", quantity: 2, minQuantity: 4, unit: "tub", expiryMonths: 12 },
  ];

  for (const it of items) {
    const expiryDate = it.expiryMonths
      ? addMonths(it.expiryMonths - Math.floor(Math.random() * Math.min(it.expiryMonths, 6)))
      : null;
    await db.item.upsert({
      where: { sku: it.sku },
      update: {},
      create: {
        sku: it.sku,
        name: it.name,
        unit: it.unit ?? "each",
        quantity: it.quantity,
        minQuantity: it.minQuantity,
        expiryDate,
        categoryId: catByName[it.category]?.id,
        locationId: locByName[it.location]?.id,
      },
    });
  }

  // A few transactions for audit history
  const allItems = await db.item.findMany({ take: 10 });
  for (const item of allItems) {
    await db.transaction.create({
      data: {
        itemId: item.id,
        userId: admin.id,
        action: "add",
        quantity: item.quantity,
        note: "Initial stock count",
      },
    });
  }
  if (allItems[0]) {
    await db.transaction.create({
      data: {
        itemId: allItems[0].id,
        userId: member.id,
        action: "remove",
        quantity: 1,
        note: "Used on call",
      },
    });
  }

  console.log(`Seeded ${items.length} items, ${categories.length} categories, ${locations.length} locations.`);
  console.log("Login credentials:");
  console.log("  admin@firedept.local / admin123");
  console.log("  member@firedept.local / member123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
