const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  await prisma.user.deleteMany();

  await prisma.user.createMany({
    data: [
      {
        email: "alice@example.com",
        password: "alice-old-password",
        resetToken: "token-alice-123"
      },
      {
        email: "bob@example.com",
        password: "bob-old-password",
        resetToken: "token-bob-456"
      }
    ]
  });
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  });
