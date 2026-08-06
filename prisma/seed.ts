import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

async function main() {
  const directorEmail = process.env.DIRECTOR_EMAIL ?? "director@registon.uz";
  const directorPassword = process.env.DIRECTOR_PASSWORD ?? "ChangeMe123!";

  const passwordHash = await bcrypt.hash(directorPassword, 10);

  await prisma.user.upsert({
    where: { email: directorEmail },
    update: {},
    create: {
      name: "Direktor",
      email: directorEmail,
      passwordHash,
      role: "DIRECTOR",
      isApproved: true,
      isActive: true,
    },
  });

  const englishDirection = await prisma.direction.upsert({
    where: { name: "Ingliz tili" },
    update: {},
    create: { name: "Ingliz tili" },
  });

  const levelNames = [
    "Beginner",
    "Elementary",
    "Pre-Intermediate",
    "Intermediate",
    "Upper-Intermediate",
    "Advanced",
  ];

  for (const name of levelNames) {
    await prisma.level.upsert({
      where: { directionId_name: { directionId: englishDirection.id, name } },
      update: {},
      create: { name, directionId: englishDirection.id },
    });
  }

  await prisma.siteContent.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      heroTitle: "Registon — Jizzax filiali",
      heroSubtitle: "Bilim va kelajak sari birinchi qadam",
      aboutText:
        "Registon o'quv markazining Jizzax filiali sifatida biz sifatli ta'lim va individual yondashuvni taqdim etamiz.",
      address: "Jizzax shahri",
      phone: "+998 90 000 00 00",
    },
  });

  console.log(`Seed tugadi. Direktor login: ${directorEmail} / ${directorPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
