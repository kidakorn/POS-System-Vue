import bcrypt from 'bcryptjs'

import { prisma } from '../src/lib/prisma.js'

const PERMISSIONS = [
  ['dashboard.view', 'View dashboard'],
  ['product.read', 'View products'],
  ['product.create', 'Create products'],
  ['product.update', 'Update products'],
  ['product.delete', 'Delete products'],
  ['category.read', 'View categories'],
  ['category.create', 'Create categories'],
  ['category.update', 'Update categories'],
  ['category.delete', 'Delete categories'],
  ['inventory.read', 'View inventory'],
  ['inventory.adjust', 'Adjust inventory'],
  ['inventory.transfer', 'Transfer inventory'],
  ['sale.read', 'View sales'],
  ['sale.create', 'Create sales'],
  ['sale.cancel', 'Cancel sales'],
  ['sale.refund', 'Refund sales'],
  ['payment.read', 'View payments'],
  ['customer.read', 'View customers'],
  ['customer.create', 'Create customers'],
  ['customer.update', 'Update customers'],
  ['customer.delete', 'Delete customers'],
  ['branch.read', 'View branches'],
  ['branch.create', 'Create branches'],
  ['branch.update', 'Update branches'],
  ['branch.delete', 'Delete branches'],
  ['supplier.read', 'View suppliers'],
  ['supplier.create', 'Create suppliers'],
  ['supplier.update', 'Update suppliers'],
  ['supplier.delete', 'Delete suppliers'],
  ['purchase.read', 'View purchases'],
  ['purchase.create', 'Create purchases'],
  ['purchase.update', 'Update purchases'],
  ['purchase.delete', 'Delete purchases'],
  ['cash.read', 'View cash'],
  ['cash.manage', 'Manage cash'],
  ['promotion.read', 'View promotions'],
  ['promotion.create', 'Create promotions'],
  ['promotion.update', 'Update promotions'],
  ['promotion.delete', 'Delete promotions'],
  ['report.view', 'View reports'],
  ['user.read', 'View users'],
  ['user.create', 'Create users'],
  ['user.update', 'Update users'],
  ['user.delete', 'Delete users'],
  ['role.read', 'View roles'],
  ['role.create', 'Create roles'],
  ['role.update', 'Update roles'],
  ['role.delete', 'Delete roles'],
  ['permission.read', 'View permissions'],
  ['audit.view', 'View audit logs'],
  ['settings.manage', 'Manage settings'],
]

const SAMPLE_CATEGORIES = [
  ['Beverages', 'Drinks and refreshments'],
  ['Food', 'Prepared food items'],
  ['Snacks', 'Packaged snacks'],
  ['Household', 'Home and cleaning products'],
  ['Health & Beauty', 'Personal care products'],
]

const SAMPLE_PAYMENT_METHODS = [
  ['Cash', 'cash'],
  ['Credit Card', 'card'],
  ['Debit Card', 'card'],
  ['Bank Transfer', 'bank_transfer'],
  ['QR Payment', 'qr'],
]

const CASHIER_PERMISSIONS = [
  'dashboard.view',
  'sale.read',
  'sale.create',
  'product.read',
  'customer.read',
  'customer.create',
]

async function main() {
  const org = await prisma.organization.upsert({
    where: { slug: 'main' },
    update: {},
    create: { name: 'Main Organization', slug: 'main' },
  })

  const branch = await prisma.branch.upsert({
    where: { code: 'MAIN' },
    update: {},
    create: { organizationId: org.id, name: 'Main Branch', code: 'MAIN' },
  })

  for (const [name, description] of SAMPLE_CATEGORIES) {
    await prisma.category.upsert({
      where: { organizationId_name: { organizationId: org.id, name } },
      update: {},
      create: { organizationId: org.id, name, description, status: 'active' },
    })
  }

  for (const [name, type] of SAMPLE_PAYMENT_METHODS) {
    await prisma.paymentMethod.upsert({
      where: { organizationId_name: { organizationId: org.id, name } },
      update: {},
      create: { organizationId: org.id, name, type, isActive: true },
    })
  }

  for (const [key, name] of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key },
      update: { name },
      create: { key, name },
    })
  }

  const allPermissions = await prisma.permission.findMany()

  const ownerRole = await prisma.role.upsert({
    where: { organizationId_name: { organizationId: org.id, name: 'Owner' } },
    update: { isSystem: true, description: 'Full access to all features' },
    create: {
      organizationId: org.id,
      name: 'Owner',
      description: 'Full access to all features',
      isSystem: true,
    },
  })

  const cashierRole = await prisma.role.upsert({
    where: { organizationId_name: { organizationId: org.id, name: 'Cashier' } },
    update: { isSystem: true },
    create: {
      organizationId: org.id,
      name: 'Cashier',
      description: 'Point of sale operations',
      isSystem: true,
    },
  })

  const cashierPermissionIds = allPermissions
    .filter((p) => CASHIER_PERMISSIONS.includes(p.key))
    .map((p) => p.id)

  await prisma.rolePermission.deleteMany({ where: { roleId: ownerRole.id } })
  await prisma.rolePermission.createMany({
    data: allPermissions.map((p) => ({ roleId: ownerRole.id, permissionId: p.id })),
  })

  await prisma.rolePermission.deleteMany({ where: { roleId: cashierRole.id } })
  await prisma.rolePermission.createMany({
    data: cashierPermissionIds.map((permissionId) => ({
      roleId: cashierRole.id,
      permissionId,
    })),
  })

  const passwordHash = await bcrypt.hash('Admin123!', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      organizationId: org.id,
      name: 'Admin',
      email: 'admin@example.com',
      passwordHash,
      isActive: true,
    },
  })

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: admin.id, roleId: ownerRole.id } },
    update: {},
    create: { userId: admin.id, roleId: ownerRole.id },
  })

  await prisma.userBranch.upsert({
    where: { userId_branchId: { userId: admin.id, branchId: branch.id } },
    update: {},
    create: { userId: admin.id, branchId: branch.id },
  })

  console.log('Seed completed.')
  console.log('Admin login: admin@example.com / Admin123!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
