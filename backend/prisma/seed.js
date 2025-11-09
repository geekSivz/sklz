const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("Starting database seeding...");

  // Create default super admin user
  const superAdminPassword = await bcrypt.hash("superadmin123", 10);
  
  const superAdminUser = await prisma.user.upsert({
    where: { username: "superadmin" },
    update: {},
    create: {
      username: "superadmin",
      password: superAdminPassword,
      fullName: "Super Administrator",
      email: "superadmin@sklz.local",
      role: "superadmin",
      userType: "admin",
      isActive: true,
      canDelete: true,
      canApprove: true,
    },
  });

  console.log("✅ Default super admin user created:");
  console.log("   Username: superadmin");
  console.log("   Password: superadmin123");
  console.log("   Email:", superAdminUser.email);
  console.log("   Role:", superAdminUser.role);
  console.log("   Can Delete: Yes");
  console.log("   Can Approve: Yes");

  // Create default settings
  const settings = await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      appTitle: "SKLZ School Management",
      slogan: "Excellence in Education",
      themeColor: "#ffffff",
      showButtonLabels: true,
      enableSearch: true,
      searchApiThreshold: 50,
    },
  });

  console.log("✅ Default settings created");
  console.log("   App Title:", settings.appTitle);
  console.log("   Theme Color:", settings.themeColor);
  console.log("   Search Enabled:", settings.enableSearch);
  console.log("   Search API Threshold:", settings.searchApiThreshold);

  console.log("\n🎉 Database seeding completed!");
}

main()
  .catch((e) => {
    console.error("❌ Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

