const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@example.com';
  const password = 'adminpassword'; // Default password
  
  // Hash the password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  console.log(`🌱 Seeding database...`);

  const admin = await prisma.user.upsert({
    where: { email: email },
    update: {
        name: 'Admin' // Ensure name is set if updating
    }, 
    create: {
      email: email,
      password: hashedPassword,
      name: 'Admin',
      role: 'ADMIN',
    },
  });

  console.log(`
✅ Admin user seeded!
---------------------
Email:    ${email}
Password: ${password}
Role:     ${admin.role}
---------------------
  `);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
