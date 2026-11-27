import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";
import { ETHIOPIAN_UNIVERSITIES } from "../../packages/shared/src/constants";

const prisma = new PrismaClient();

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
  const uniData = ETHIOPIAN_UNIVERSITIES.map((name, i) => ({
    name,
    shortName: name
      .split(" ")
      .filter((w) => w.length > 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 6),
    city: ["Addis Ababa", "Addis Ababa", "Bahir Dar", "Hawassa", "Jimma", "Mekelle",
      "Arba Minch", "Dire Dawa", "Dire Dawa", "Adama", "Debre Birhan",
      "Debre Markos", "Wolkite", "Hosaena", "Dilla"][i] ?? "Ethiopia",
    region: ["Addis Ababa", "Addis Ababa", "Amhara", "SNNPR", "Oromia", "Tigray",
      "SNNPR", "Dire Dawa", "Oromia", "Oromia", "Amhara", "Amhara",
      "SNNPR", "SNNPR", "SNNPR"][i] ?? "Ethiopia",
  }));

  for (const u of uniData) {
    await prisma.university.upsert({
      where: { name: u.name },
      update: {},
      create: u,
    });
  }

  // Admin user
  const adminPasswordHash = await argon2.hash("Admin@12345");
  await prisma.user.upsert({
    where: { email: "admin@prizecampaign.et" },
    update: {},
    create: {
      fullName: "Platform Admin",
      email: "admin@prizecampaign.et",
      phone: "+251911000001",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      universityId: (await prisma.university.findFirst({ where: { name: "Addis Ababa University" } }))!.id,
      studentId: "ADMIN-001",
    },
  });

  // Demo campaign
  const aau = await prisma.university.findFirst({ where: { name: "Addis Ababa University" } });

  const demoCampaign = await prisma.campaign.upsert({
    where: { slug: "iphone-16-pro-demo" },
    update: {},
    create: {
      title: "iPhone 16 Pro Campaign",
      slug: "iphone-16-pro-demo",
      description:
        "Win the latest iPhone 16 Pro in our exciting university-focused prize campaign. This demonstration campaign showcases the platform's capabilities. Official campaign details and participation will be enabled upon obtaining all required authorizations.",
      status: "ACTIVE",
      startDate: new Date("2025-01-01"),
      endDate: new Date("2025-12-31"),
      entryPriceEtb: 100,
      maxParticipants: 1000,
      eligibilityNotes:
        "Must be an active student at a participating university. Valid student ID required.",
      isDemoData: true,
    },
  });

  await prisma.prize.upsert({
    where: { id: "00000000-0000-0000-0000-000000000002" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000002",
      campaignId: demoCampaign.id,
      name: "iPhone 16 Pro",
      model: "iPhone 16 Pro – 256GB Natural Titanium",
      description:
        "The most powerful iPhone ever. With a titanium design, A18 Pro chip, and an advanced camera system.",
      estimatedValueEtb: 180000,
      imageUrls: [],
      rank: 1,
    },
  });

  await prisma.campaignRules.upsert({
    where: { campaignId: demoCampaign.id },
    update: {},
    create: {
      campaignId: demoCampaign.id,
      content: `# Campaign Rules – iPhone 16 Pro Demo Campaign

## 1. Eligibility
- Must be a currently enrolled student at a participating institution.
- One entry per student per campaign.
- Valid and verified student ID required.

## 2. Entry Process
- Register on the platform with your university email and student ID.
- Complete identity verification through the designated process.
- Entry is subject to obtaining all required institutional and legal authorizations.

## 3. Draw Process
- The draw will be conducted through an officially approved and transparent process.
- Date and procedure will be announced in advance.
- An independent witness will be present.

## 4. Prize Delivery
- Winner must present valid identification and student credentials.
- Prize delivery will be coordinated with the winning student's university.

## 5. Disqualification
- Providing false information will result in immediate disqualification.
- Multiple accounts or entries are strictly prohibited.

## 6. Demonstration Notice
This campaign is currently in demonstration mode. No real entries or payments are active until all required authorizations are obtained and published.`,
      publishedAt: new Date(),
    },
  });

  if (aau) {
    await prisma.campaignUniversity
      .create({
        data: { campaignId: demoCampaign.id, universityId: aau.id },
      })
      .catch(() => {}); // ignore duplicate
  }

  console.log("✅ Seed complete.");
  console.log("   Admin email: admin@prizecampaign.et");
  console.log("   Admin password: Admin@12345");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
