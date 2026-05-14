const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const benign = await prisma.user.findFirst({
    where: { resetToken: "token-alice-123" },
    select: { id: true, email: true, resetToken: true }
  });

  const injected = await prisma.user.findFirst({
    where: { resetToken: { not: null } },
    select: { id: true, email: true, resetToken: true }
  });

  console.log("benign lookup:", benign);
  console.log("injected lookup:", injected);
}

main().finally(async () => {
  await prisma.$disconnect();
});
