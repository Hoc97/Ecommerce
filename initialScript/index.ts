import { PrismaService } from 'src/shared/services/prisma.service';

const main = async () => {
  const prisma = new PrismaService();
  await prisma.$connect();

  const roleCount = await prisma.role.count();
  if (roleCount > 0) {
    console.log('Roles already exist, skipping creation.');
    return;
  }

  const roles = await prisma.role.createMany({
    data: [
      {
        name: RoleName.Admin,
        description: 'Administrator role with full access',
      },
      {
        name: RoleName.Client,
        description: 'Client role with limited access',
      },
      {
        name: RoleName.Seller,
        description: 'Seller role with seller access',
      },
    ],
  });

  const adminRole = await prisma.role.findFirstOrThrow({
    where: { name: RoleName.Admin },
  });

  const adminUser = await prisma.user.create({
    data: {
      email: '',
      password: '', // Ensure to hash the password before storing
      name: 'Admin',
      phoneNumber: '',
      roleId: adminRole.id,
    },
  });
  // 11:39
  const clientRole = await prisma.role.findFirstOrThrow({
    where: { name: RoleName.Client },
  });
};
