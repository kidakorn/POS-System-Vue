import { Router } from 'express'

import * as permissionsController from '../controllers/permissions.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/rbac.js'

const router = Router()

router.get('/', requireAuth, requirePermission('permission.read'), permissionsController.list)

export default router
