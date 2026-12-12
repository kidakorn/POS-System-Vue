import { Router } from 'express'

import authRoutes from './auth.js'
import branchesRoutes from './branches.js'
import categoriesRoutes from './categories.js'
import inventoryRoutes from './inventory.js'
import organizationRoutes from './organization.js'
import paymentMethodsRoutes from './payment-methods.js'
import permissionsRoutes from './permissions.js'
import productsRoutes from './products.js'
import purchaseOrdersRoutes from './purchase-orders.js'
import reportsRoutes from './reports.js'
import rolesRoutes from './roles.js'
import salesRoutes from './sales.js'
import stockTransfersRoutes from './stock-transfers.js'
import suppliersRoutes from './suppliers.js'
import usersRoutes from './users.js'

const router = Router()

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

router.use('/auth', authRoutes)
router.use('/users', usersRoutes)
router.use('/roles', rolesRoutes)
router.use('/permissions', permissionsRoutes)
router.use('/branches', branchesRoutes)
router.use('/categories', categoriesRoutes)
router.use('/inventory', inventoryRoutes)
router.use('/payment-methods', paymentMethodsRoutes)
router.use('/products', productsRoutes)
router.use('/purchase-orders', purchaseOrdersRoutes)
router.use('/reports', reportsRoutes)
router.use('/sales', salesRoutes)
router.use('/stock-transfers', stockTransfersRoutes)
router.use('/suppliers', suppliersRoutes)
router.use('/organization', organizationRoutes)

export default router
