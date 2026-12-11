import { Router } from 'express'

import authRoutes from './auth.js'
import branchesRoutes from './branches.js'
import categoriesRoutes from './categories.js'
import inventoryRoutes from './inventory.js'
import organizationRoutes from './organization.js'
import permissionsRoutes from './permissions.js'
import productsRoutes from './products.js'
import rolesRoutes from './roles.js'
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
router.use('/products', productsRoutes)
router.use('/organization', organizationRoutes)

export default router
