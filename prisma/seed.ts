import { PrismaClient, Role, TaxType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("ChangeMe1!", 12);

  const departments = await Promise.all([
    prisma.department.upsert({
      where: { name: "Engineering" },
      update: {},
      create: { name: "Engineering" },
    }),
    prisma.department.upsert({
      where: { name: "Operations" },
      update: {},
      create: { name: "Operations" },
    }),
  ]);

  const users: Array<{
    email: string;
    firstName: string;
    lastName: string;
    role: Role;
  }> = [
    { email: "superadmin@test.local", firstName: "Sana", lastName: "Okoro", role: "SUPER_ADMIN" },
    { email: "admin@test.local", firstName: "Ade", lastName: "Balogun", role: "ADMIN" },
    { email: "payroll.admin@test.local", firstName: "Chioma", lastName: "Eze", role: "PAYROLL_ADMIN" },
    { email: "officer@test.local", firstName: "Ibrahim", lastName: "Musa", role: "PAYROLL_OFFICER" },
    { email: "manager@test.local", firstName: "Ngozi", lastName: "Adeyemi", role: "MANAGER" },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        email: user.email,
        passwordHash,
        firstName: user.firstName,
        lastName: user.lastName,
        assignedRoles: { create: { role: user.role } },
      },
    });
  }

  const employeeSeeds = [
    { email: "amaka.okafor@test.local", firstName: "Amaka", lastName: "Okafor", code: "EMP-001", title: "Software Engineer", dept: 0, salary: "450000.00" },
    { email: "tunde.lawal@test.local", firstName: "Tunde", lastName: "Lawal", code: "EMP-002", title: "QA Analyst", dept: 0, salary: "320000.00" },
    { email: "fatima.bello@test.local", firstName: "Fatima", lastName: "Bello", code: "EMP-003", title: "Ops Coordinator", dept: 1, salary: "280000.00" },
    { email: "kofi.mensah@test.local", firstName: "Kofi", lastName: "Mensah", code: "EMP-004", title: "Accountant", dept: 1, salary: "360000.00" },
    { email: "zainab.hassan@test.local", firstName: "Zainab", lastName: "Hassan", code: "EMP-005", title: "People Partner", dept: 1, salary: "300000.00" },
  ];

  for (const seed of employeeSeeds) {
    const user = await prisma.user.upsert({
      where: { email: seed.email },
      update: {},
      create: {
        email: seed.email,
        passwordHash,
        firstName: seed.firstName,
        lastName: seed.lastName,
        assignedRoles: { create: { role: "EMPLOYEE" } },
      },
    });

    await prisma.employeeProfile.upsert({
      where: { employeeCode: seed.code },
      update: {},
      create: {
        userId: user.id,
        employeeCode: seed.code,
        departmentId: departments[seed.dept].id,
        jobTitle: seed.title,
        hireDate: new Date("2024-01-15"),
        baseSalary: seed.salary,
      },
    });
  }

  await prisma.taxRule.upsert({
    where: { id: "00000000-0000-4000-8000-000000000001" },
    update: {},
    create: {
      id: "00000000-0000-4000-8000-000000000001",
      name: "Federal Tax 2026",
      type: TaxType.FLAT_RATE,
      rate: "0.0750",
      isActive: true,
    },
  });

  console.log("Seed complete. Default password for all @test.local users: ChangeMe1!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
