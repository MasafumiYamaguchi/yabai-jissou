const express = require("express");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const app = express();
app.use(express.json());

app.get("/debug/users", async (_req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, email: true, password: true, resetToken: true }
  });
  res.json(users);
});

// Intentionally vulnerable route:
// It assumes resetToken is a string and places user input directly in Prisma "where".
app.post("/vuln/reset-password", async (req, res) => {
  if ((req.body.resetToken ?? "") === "") {
    res.status(400).json({ msg: "invalid code" });
    return;
  }

  try {
    const user = await prisma.user.findFirstOrThrow({
      where: {
        resetToken: req.body.resetToken
      }
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { password: req.body.password, resetToken: null }
    });

    res.json({ msg: `password reset for ${user.email}` });
  } catch (_e) {
    res.status(400).json({ msg: "invalid code" });
  }
});

// Safer route:
// It enforces primitive string type and basic token shape before query.
app.post("/safe/reset-password", async (req, res) => {
  const token = req.body.resetToken;
  const newPassword = req.body.password;

  if (typeof token !== "string" || token.length < 8 || token.length > 128) {
    res.status(400).json({ msg: "invalid code" });
    return;
  }

  if (!/^[A-Za-z0-9-]+$/.test(token)) {
    res.status(400).json({ msg: "invalid code" });
    return;
  }

  if (typeof newPassword !== "string" || newPassword.length < 8) {
    res.status(400).json({ msg: "invalid password" });
    return;
  }

  try {
    const user = await prisma.user.findFirstOrThrow({
      where: { resetToken: token }
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { password: newPassword, resetToken: null }
    });

    res.json({ msg: `password reset for ${user.email}` });
  } catch (_e) {
    res.status(400).json({ msg: "invalid code" });
  }
});

const port = Number(process.env.PORT || 3100);
app.listen(port, () => {
  console.log(`server listening on http://localhost:${port}`);
});
