// Uso: npm run make-admin -- email@esempio.it
import { PrismaClient } from "@prisma/client";

const email = process.argv[2];
if (!email) {
  console.error("Uso: npm run make-admin -- email@esempio.it");
  process.exit(1);
}

const prisma = new PrismaClient();
const { count } = await prisma.user.updateMany({ where: { email }, data: { role: "ADMIN" } });
await prisma.$disconnect();

if (count === 0) {
  console.error(`Nessun utente registrato con l'email ${email}`);
  process.exit(1);
}
console.log(`${email} ora è amministratore. Deve uscire e accedere di nuovo.`);
