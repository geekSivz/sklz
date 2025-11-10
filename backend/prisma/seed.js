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

  // Create default designations
  const designations = [
    { name: "Principal" },
    { name: "Vice Principal" },
    { name: "Head Teacher" },
    { name: "Senior Teacher" },
    { name: "Teacher" },
    { name: "Assistant Teacher" },
    { name: "Lab Assistant" },
    { name: "Librarian" },
    { name: "Counselor" },
    { name: "Administrative Staff" },
  ];

  for (const designation of designations) {
    await prisma.designation.upsert({
      where: { name: designation.name },
      update: {},
      create: designation,
    });
  }

  console.log("✅ Default designations created:", designations.length);

  // Create default departments
  const departments = [
    { name: "Mathematics" },
    { name: "Science" },
    { name: "English" },
    { name: "Social Studies" },
    { name: "Languages" },
    { name: "Physical Education" },
    { name: "Arts & Crafts" },
    { name: "Computer Science" },
    { name: "Library" },
    { name: "Administration" },
  ];

  for (const department of departments) {
    await prisma.department.upsert({
      where: { name: department.name },
      update: {},
      create: department,
    });
  }

  console.log("✅ Default departments created:", departments.length);

  // Create default standards (classes)
  const standards = [
    { name: "Pre-KG" },
    { name: "LKG" },
    { name: "UKG" },
    { name: "Class 1" },
    { name: "Class 2" },
    { name: "Class 3" },
    { name: "Class 4" },
    { name: "Class 5" },
    { name: "Class 6" },
    { name: "Class 7" },
    { name: "Class 8" },
    { name: "Class 9" },
    { name: "Class 10" },
    { name: "Class 11" },
    { name: "Class 12" },
  ];

  for (const standard of standards) {
    await prisma.standard.upsert({
      where: { name: standard.name },
      update: {},
      create: standard,
    });
  }

  console.log("✅ Default standards created:", standards.length);

  // Create default sections
  const sections = [
    { name: "A" },
    { name: "B" },
    { name: "C" },
    { name: "D" },
    { name: "E" },
  ];

  for (const section of sections) {
    await prisma.section.upsert({
      where: { name: section.name },
      update: {},
      create: section,
    });
  }

  console.log("✅ Default sections created:", sections.length);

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

