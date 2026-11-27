import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

const UNIVERSITIES = [
  { name: "Addis Ababa University",                    shortName: "AAU",   city: "Addis Ababa",  region: "Addis Ababa" },
  { name: "Addis Ababa Science and Technology University", shortName: "AASTU", city: "Addis Ababa",  region: "Addis Ababa" },
  { name: "Bahir Dar University",                      shortName: "BDU",   city: "Bahir Dar",    region: "Amhara" },
  { name: "Hawassa University",                        shortName: "HU",    city: "Hawassa",      region: "SNNPR" },
  { name: "Jimma University",                          shortName: "JU",    city: "Jimma",        region: "Oromia" },
  { name: "Mekelle University",                        shortName: "MU",    city: "Mekelle",      region: "Tigray" },
  { name: "Arba Minch University",                     shortName: "AMU",   city: "Arba Minch",   region: "SNNPR" },
  { name: "Dire Dawa University",                      shortName: "DDU",   city: "Dire Dawa",    region: "Dire Dawa" },
  { name: "Haramaya University",                       shortName: "HRU",   city: "Dire Dawa",    region: "Oromia" },
  { name: "Adama Science and Technology University",   shortName: "ASTU",  city: "Adama",        region: "Oromia" },
  { name: "Debre Birhan University",                   shortName: "DBU",   city: "Debre Birhan", region: "Amhara" },
  { name: "Debre Markos University",                   shortName: "DMU",   city: "Debre Markos", region: "Amhara" },
  { name: "Wolkite University",                        shortName: "WKU",   city: "Wolkite",      region: "SNNPR" },
  { name: "Wachemo University",                        shortName: "WCU",   city: "Hosaena",      region: "SNNPR" },
  { name: "Dilla University",                          shortName: "DU",    city: "Dilla",        region: "SNNPR" },
];

async function main() {
  console.log("🌱 Seeding database...");

  // System config
  await prisma.systemConfig.upsert({
    where: { id: "00000000-0000-0000-0000-000000000001" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000001",
      paymentsEnabled: false,
      entriesEnabled: false,
      drawEnabled: false,
    },
  });

  // Universities
  for (const u of UNIVERSITIES) {
    await prisma.university.upsert({ where: { name: u.name }, update: {}, create: u });
  }

  // Admin user
  const adminHash = await argon2.hash("Admin@12345");
  const aau = await prisma.university.findFirst({ where: { name: "Addis Ababa University" } });

  await prisma.user.upsert({
    where: { email: "admin@prizecampaign.et" },
    update: {},
    create: {
      fullName:     "Platform Admin",
      email:        "admin@prizecampaign.et",
      phone:        "+251911000001",
      passwordHash: adminHash,
      role:         "ADMIN",
      universityId: aau!.id,
      studentId:    "ADMIN-001",
    },
  });

  // Demo campaign
  const demo = await prisma.campaign.upsert({
    where: { slug: "iphone-16-pro-demo" },
    update: {},
    create: {
      title:            "iPhone 16 Pro Campaign",
      slug:             "iphone-16-pro-demo",
      description:      "Win the latest iPhone 16 Pro in our university-focused prize campaign. This demonstration campaign showcases the platform. Official launch pending required authorizations.",
      status:           "ACTIVE",
      startDate:        new Date("2025-01-01"),
      endDate:          new Date("2025-12-31"),
      entryPriceEtb:    100,
      maxParticipants:  1000,
      eligibilityNotes: "Must be an active, enrolled student at a participating university. Valid student ID required.",
      isDemoData:       true,
    },
  });

  await prisma.prize.upsert({
    where: { id: "00000000-0000-0000-0000-000000000002" },
    update: {},
    create: {
      id:               "00000000-0000-0000-0000-000000000002",
      campaignId:       demo.id,
      name:             "iPhone 16 Pro",
      model:            "iPhone 16 Pro — 256GB Natural Titanium",
      description:      "The most powerful iPhone ever. Titanium design, A18 Pro chip, and an advanced camera system.",
      estimatedValueEtb: 180000,
      imageUrls:        [],
      rank:             1,
    },
  });

  await prisma.campaignRules.upsert({
    where: { campaignId: demo.id },
    update: {},
    create: {
      campaignId:  demo.id,
      publishedAt: new Date(),
      content: `# Campaign Rules — iPhone 16 Pro Demo Campaign

## 1. Eligibility
- Must be a currently enrolled student at a participating institution.
- One entry per student per campaign.
- Valid and verified student ID required.

## 2. Entry Process
- Register with your university email and student ID.
- Complete identity verification through the designated process.
- Entry is subject to obtaining all required authorizations.

## 3. Draw Process
- The draw follows an officially approved, transparent procedure.
- Date and procedure will be announced in advance.
- An independent witness will be present.

## 4. Prize Delivery
- Winner must present valid identification and student credentials.
- Prize delivery coordinated with the student's university.

## 5. Disqualification
- Providing false information results in immediate disqualification.
- Multiple accounts or entries are strictly prohibited.

## 6. Demonstration Notice
This campaign is in demonstration mode. No real entries or payments are active until all required authorizations are obtained and published.`,
    },
  });

  if (aau) {
    await prisma.campaignUniversity
      .create({ data: { campaignId: demo.id, universityId: aau.id } })
      .catch(() => {});
  }

  console.log("✅ Seed complete.");
  console.log("   Admin: admin@prizecampaign.et / Admin@12345");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
