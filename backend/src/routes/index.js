import { Router } from 'express'

import authRoutes from './auth.js'
import branchesRoutes from './branches.js'
import organizationRoutes from './organization.js'
import permissionsRoutes from './permissions.js'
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
router.use('/organization', organizationRoutes)

export default router
