require('dotenv').config();
const bcrypt = require('bcryptjs');
const prisma = require('../db');

// Seed: buat 1 akun admin default.
// Pakai upsert supaya aman dijalankan berkali-kali (tidak error jika sudah ada).
async function main() {
    const email = 'admin@mail.com';
    const password = 'admin123';
    const hash = await bcrypt.hash(password, 10);

    const admin = await prisma.user.upsert({
        where: { email },
        update: { role: 'admin' },
        create: { email, password: hash, role: 'admin' },
    });

    console.log('✔ Akun admin siap:', {
        id: admin.id,
        email: admin.email,
        role: admin.role,
    });
    console.log(`  Login pakai -> email: ${email} | password: ${password}`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
