import { PrismaClient, BackupDestination, BackupFrequency, SocialPlatform, LeadershipType, ContactSector, ContactStatus } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

const CLOUD = "fpbvdt7a";

function cloudinary(publicId: string): { imageUrl: string; cloudinaryId: string } {
  return {
    imageUrl: `https://res.cloudinary.com/${CLOUD}/image/upload/${publicId}.jpg`,
    cloudinaryId: publicId,
  };
}

async function main() {
  console.log("🌱 Starting fresh seed...");

  // ─────────────────────────────────────────
  // 1. Wipe all data except Admin
  // ─────────────────────────────────────────
  const tablesToDelete = [
    "activity_logs",
    "login_history",
    "backup_logs",
    "gallery_images",
    "gallery_videos",
    "vigilance_images",
    "leadership_members",
    "clients",
    "newsletter_subscribers",
    "contact_submissions",
    "branch_staff",
    "branches",
    "social_media_links",
    "system_settings",
    "backup_configs",
    "security_events",
    "health_checks",
  ];

  for (const table of tablesToDelete) {
    await prisma.$executeRawUnsafe(`DELETE FROM "${table}"`);
  }

  console.log("✅ All data wiped (admin preserved).");

  // ─────────────────────────────────────────
  // 2. Ensure Default Admin
  // ─────────────────────────────────────────
  const existingAdmin = await prisma.admin.findUnique({
    where: { email: "admin@sevenstar.com" },
  });

  if (!existingAdmin) {
    const passwordHash = await argon2.hash("Admin@SevenStar2024!", {
      type: argon2.argon2id,
      memoryCost: 2 ** 16,
      timeCost: 3,
      parallelism: 1,
    });

    await prisma.admin.create({
      data: {
        email: "admin@sevenstar.com",
        passwordHash,
        name: "Super Admin",
        isActive: true,
      },
    });
    console.log("✅ Default admin created: admin@sevenstar.com");
  } else {
    console.log("⚠️  Admin already exists, skipping.");
  }

  // ─────────────────────────────────────────
  // 3. Clients
  // ─────────────────────────────────────────
  const clients = [
    { name: "First Bank of Nigeria", publicId: "clients/logo_1", websiteUrl: "https://www.firstbanknigeria.com" },
    { name: "Lagos Business School", publicId: "clients/logo_2", websiteUrl: "https://www.lbs.edu.ng" },
    { name: "Eko Hospital", publicId: "clients/logo_3", websiteUrl: "https://www.ekohospital.com" },
    { name: "Zenith Bank PLC", publicId: "clients/logo_4", websiteUrl: "https://www.zenithbank.com" },
    { name: "Transcorp Hilton Abuja", publicId: "clients/logo_5", websiteUrl: "https://www.transcorp-hilton.com" },
    { name: "MTN Nigeria", publicId: "clients/logo_6", websiteUrl: "https://www.mtnonline.com" },
  ];

  for (const [i, c] of clients.entries()) {
    const url = cloudinary(c.publicId);
    await prisma.client.create({
      data: {
        name: c.name,
        logoUrl: url.imageUrl,
        cloudinaryId: url.cloudinaryId,
        websiteUrl: c.websiteUrl,
        displayOrder: i + 1,
        isActive: true,
      },
    });
  }
  console.log("✅ Clients seeded.");

  // ─────────────────────────────────────────
  // 4. Leadership Members
  // ─────────────────────────────────────────
  const leadership = [
    { type: "LEADER" as LeadershipType, publicId: "leadership/member_1", name: "Chief James O. Adebayo", role: "Chairman", message: "Our mission is to provide unparalleled security solutions across Africa." },
    { type: "LEADER" as LeadershipType, publicId: "leadership/member_2", name: "Dr. Funmilayo A. Ogunlesi", role: "Managing Director", message: "We are committed to excellence in every service we deliver." },
    { type: "EXECUTIVE" as LeadershipType, publicId: "leadership/member_3", name: "Engr. Olusegun O. Oke", role: "Director of Operations", message: null },
    { type: "EXECUTIVE" as LeadershipType, publicId: "leadership/member_4", name: "Barr. Chinedu O. Okonkwo", role: "Legal Advisor", message: null },
    { type: "EXECUTIVE" as LeadershipType, publicId: "leadership/member_5", name: "Mrs. Yetunde A. Bello", role: "Head of Client Relations", message: null },
  ];

  for (const [i, l] of leadership.entries()) {
    const url = cloudinary(l.publicId);
    await prisma.leadershipMember.create({
      data: {
        type: l.type,
        name: l.name,
        role: l.role,
        message: l.message,
        imageUrl: url.imageUrl,
        cloudinaryId: url.cloudinaryId,
        displayOrder: i + 1,
        isActive: true,
      },
    });
  }
  console.log("✅ Leadership members seeded.");

  // ─────────────────────────────────────────
  // 5. Branches + Staff
  // ─────────────────────────────────────────
  const branchData = [
    {
      name: "Lagos Headquarters",
      address: "42 Marina Street, Lagos Island, Lagos",
      phone: "+234-1-270-0100",
      mobile: "+234-802-000-1001",
      email: "lagos@sevenstarsecurity.com",
      latitude: 6.4531,
      longitude: 3.3958,
      googleMapsUrl: "https://goo.gl/maps/lagos-hq",
      staff: [
        { name: "Adebayo Ogunlesi", designation: "Regional Manager" },
        { name: "Chinwe Okeke", designation: "Operations Supervisor" },
        { name: "Emeka Nwosu", designation: "Security Officer" },
      ],
    },
    {
      name: "Abuja Office",
      address: "15 Herbert Macaulay Way, Central Business District, Abuja",
      phone: "+234-9-700-0200",
      mobile: "+234-803-111-2002",
      email: "abuja@sevenstarsecurity.com",
      latitude: 9.0579,
      longitude: 7.4951,
      googleMapsUrl: "https://goo.gl/maps/abuja-office",
      staff: [
        { name: "Fatima Usman", designation: "Branch Manager" },
        { name: "Suleiman Ibrahim", designation: "Shift Lead" },
      ],
    },
    {
      name: "Port Harcourt Branch",
      address: "78 Trans Amadi Road, Port Harcourt, Rivers",
      phone: "+234-84-700-0300",
      mobile: "+234-805-222-3003",
      email: "portharcourt@sevenstarsecurity.com",
      latitude: 4.8156,
      longitude: 7.0498,
      googleMapsUrl: "https://goo.gl/maps/ph-branch",
      staff: [
        { name: "Ngozi Eze", designation: "Branch Manager" },
        { name: "Chidi Okafor", designation: "Security Supervisor" },
      ],
    },
  ];

  for (const [branchIdx, b] of branchData.entries()) {
    const branch = await prisma.branch.create({
      data: {
        name: b.name,
        address: b.address,
        phone: b.phone,
        mobile: b.mobile,
        email: b.email,
        latitude: b.latitude,
        longitude: b.longitude,
        googleMapsUrl: b.googleMapsUrl,
        displayOrder: branchIdx + 1,
        isActive: true,
      },
    });

    for (const [staffIdx, s] of b.staff.entries()) {
      await prisma.branchStaff.create({
        data: {
          branchId: branch.id,
          name: s.name,
          designation: s.designation,
          displayOrder: staffIdx + 1,
          isActive: true,
        },
      });
    }
  }
  console.log("✅ Branches and staff seeded.");

  // ─────────────────────────────────────────
  // 6. Vigilance Images
  // ─────────────────────────────────────────
  const vigilanceImages = [
    { caption: "24/7 CCTV Monitoring Center", publicId: "vigilance/image_1" },
    { caption: "Armed Response Team Training", publicId: "vigilance/image_2" },
    { caption: "Security Patrol Vehicles", publicId: "vigilance/image_3" },
  ];

  for (const [i, v] of vigilanceImages.entries()) {
    const url = cloudinary(v.publicId);
    await prisma.vigilanceImage.create({
      data: {
        imageUrl: url.imageUrl,
        cloudinaryId: url.cloudinaryId,
        caption: v.caption,
        displayOrder: i + 1,
        isActive: true,
      },
    });
  }
  console.log("✅ Vigilance images seeded.");

  // ─────────────────────────────────────────
  // 7. Gallery Images
  // ─────────────────────────────────────────
  const galleryImages = [
    { caption: "Award Ceremony 2024", publicId: "gallery/image_1" },
    { caption: "Security Training Workshop", publicId: "gallery/image_2" },
    { caption: "Annual General Meeting", publicId: "gallery/image_3" },
    { caption: "Community Outreach Program", publicId: "gallery/image_4" },
    { caption: "State-of-the-art Surveillance Equipment", publicId: "gallery/image_5" },
    { caption: "Team Building Exercise", publicId: "gallery/image_6" },
  ];

  for (const [i, g] of galleryImages.entries()) {
    const url = cloudinary(g.publicId);
    await prisma.galleryImage.create({
      data: {
        imageUrl: url.imageUrl,
        cloudinaryId: url.cloudinaryId,
        caption: g.caption,
        displayOrder: i + 1,
      },
    });
  }
  console.log("✅ Gallery images seeded.");

  // ─────────────────────────────────────────
  // 8. Gallery Videos
  // ─────────────────────────────────────────
  const videos = [
    { title: "Seven Star Security — Corporate Overview", youtubeUrl: "https://www.youtube.com/watch?v=jmQ1lDcB3eE" },
    { title: "Security Best Practices Guide", youtubeUrl: "https://www.youtube.com/watch?v=w7Ej2mNLQ2E" },
  ];

  for (const v of videos) {
    await prisma.galleryVideo.create({ data: v });
  }
  console.log("✅ Gallery videos seeded.");

  // ─────────────────────────────────────────
  // 9. Social Media Links
  // ─────────────────────────────────────────
  const socialPlatforms: { platform: SocialPlatform; url: string; displayOrder: number }[] = [
    { platform: "FACEBOOK",  url: "https://facebook.com/sevenstarsecurity",  displayOrder: 1 },
    { platform: "INSTAGRAM", url: "https://instagram.com/sevenstarsecurity", displayOrder: 2 },
    { platform: "LINKEDIN",  url: "https://linkedin.com/company/sevenstarsecurity", displayOrder: 3 },
    { platform: "YOUTUBE",   url: "https://youtube.com/@sevenstarsecurity", displayOrder: 4 },
    { platform: "TIKTOK",    url: "https://tiktok.com/@sevenstarsecurity",   displayOrder: 5 },
    { platform: "TWITTER",   url: "https://twitter.com/sevenstarsecurity",   displayOrder: 6 },
  ];

  for (const social of socialPlatforms) {
    await prisma.socialMediaLink.upsert({
      where: { platform: social.platform },
      update: {},
      create: { ...social, isActive: true },
    });
  }
  console.log("✅ Social media links seeded.");

  // ─────────────────────────────────────────
  // 10. Newsletter Subscribers
  // ─────────────────────────────────────────
  const subscribers = [
    "john.doe@example.com",
    "jane.smith@example.com",
    "security.mgr@corporate.com",
    "facility.admin@hospital.com",
    "estate.manager@residential.com",
  ];

  for (const email of subscribers) {
    await prisma.newsletterSubscriber.create({
      data: { email, isSubscribed: true },
    });
  }
  console.log("✅ Newsletter subscribers seeded.");

  // ─────────────────────────────────────────
  // 11. Contact Submissions
  // ─────────────────────────────────────────
  const contacts = [
    { name: "Mr. Kunle Adepoju", email: "kunle@banking.com", phone: "+234-802-333-4444", sector: "BANKING" as ContactSector, details: "We need 24/7 security for our new branch in Victoria Island.", status: "NEW" as ContactStatus },
    { name: "Dr. Sarah Okonkwo", email: "sarah@hospital.com", phone: "+234-803-555-6666", sector: "HOSPITAL" as ContactSector, details: "Require security personnel for our private hospital in Enugu.", status: "READ" as ContactStatus },
    { name: "Mr. Emeka Obi", email: "emeka@edu.com", phone: "+234-805-777-8888", sector: "EDUCATION" as ContactSector, details: "Interested in campus security solutions for our university.", status: "NEW" as ContactStatus },
    { name: "Alhaji Yusuf Bello", email: "yusuf@hotel.com", phone: "+234-806-999-0000", sector: "HOTEL" as ContactSector, details: "Looking for security audit and personnel for our new hotel in Kano.", status: "NEW" as ContactStatus },
  ];

  for (const c of contacts) {
    await prisma.contactSubmission.create({ data: c });
  }
  console.log("✅ Contact submissions seeded.");

  // ─────────────────────────────────────────
  // 12. System Settings
  // ─────────────────────────────────────────
  const defaultSettings = [
    { key: "site_title", value: "Seven Star Security", type: "STRING" as const, description: "Site title for SEO", category: "seo" },
    { key: "site_description", value: "Enterprise Security Services", type: "STRING" as const, description: "Site meta description", category: "seo" },
    { key: "company_name", value: "Seven Star Security", type: "STRING" as const, description: "Company legal name", category: "company" },
    { key: "company_email", value: "info@sevenstarsecurity.com", type: "STRING" as const, description: "Primary company email", category: "company" },
    { key: "company_phone", value: "+234-1-270-0100", type: "STRING" as const, description: "Primary company phone", category: "company" },
    { key: "maintenance_mode", value: "false", type: "BOOLEAN" as const, description: "Enable maintenance mode for public APIs", category: "maintenance" },
    { key: "maintenance_message", value: "", type: "STRING" as const, description: "Message displayed during maintenance", category: "maintenance" },
    {
      key: "feature_flags",
      value: JSON.stringify({ newsletter: true, gallery: true, branches: true, leadership: true, executive: true, vigilance: true, socialMedia: true, contact: true }),
      type: "JSON" as const,
      description: "Feature toggles for all modules",
      category: "general",
    },
    { key: "backup_retention_days", value: "7", type: "NUMBER" as const, description: "Number of days to retain backups", category: "backup" },
    { key: "max_upload_size_mb", value: "10", type: "NUMBER" as const, description: "Maximum file upload size in MB", category: "storage" },
    { key: "address", value: "42 Marina Street, Lagos Island, Lagos", type: "STRING" as const, description: "Company address", category: "company" },
  ];

  for (const setting of defaultSettings) {
    await prisma.systemSetting.create({ data: setting as any });
  }
  console.log("✅ System settings seeded.");

  // ─────────────────────────────────────────
  // 13. Backup Configuration
  // ─────────────────────────────────────────
  await prisma.backupConfig.create({
    data: {
      isEnabled: true,
      frequency: "DAILY" as BackupFrequency,
      destination: "LOCAL" as BackupDestination,
      retentionCount: 7,
    },
  });
  console.log("✅ Backup configuration seeded.");

  console.log("\n🎉 Seed completed successfully.");
  console.log("   Admin: admin@sevenstar.com / Admin@SevenStar2024!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
