import express from "express";
import { PrismaClient } from "@prisma/client";
import { nanoid } from "nanoid";
import dotenv from "dotenv";

dotenv.config();
const app = express();
const prisma = new PrismaClient();

app.use(express.json());

// Criar URL encurtada
app.post("/shorten", async (req, res) => {
  const { original } = req.body;
  if (!original) return res.status(400).json({ error: "URL é obrigatória" });

  const short = nanoid(8); // gera código curto
  const newUrl = await prisma.url.create({
    data: { original, short },
  });

  res.json({
    shortUrl: `${req.protocol}://${req.get("host")}/${newUrl.short}`,
    original: newUrl.original,
  });
});

// Redirecionar ao acessar o link curto
app.get("/:short", async (req, res) => {
  const { short } = req.params;
  const url = await prisma.url.findUnique({ where: { short } });

  if (!url) return res.status(404).json({ error: "URL não encontrada" });

  // Contador de cliques
  await prisma.url.update({
    where: { short },
    data: { clicks: { increment: 1 } },
  });

  res.redirect(url.original);
});

// Listar todas as URLs (para debug/admin)
app.get("/urls", async (req, res) => {
  const urls = await prisma.url.findMany();
  res.json(urls);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server rodando na porta ${PORT}`));
