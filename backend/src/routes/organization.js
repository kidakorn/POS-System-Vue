import { Router } from 'express'

import * as organizationController from '../controllers/organization.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/rbac.js'
import { validate } from '../middleware/validate.js'
import { updateOrganizationSchema } from '../validators/organization.schema.js'

const router = Router()

router.get('/', requireAuth, organizationController.get)
router.patch(
  '/',
  requireAuth,
  requirePermission('settings.manage'),
  validate(updateOrganizationSchema),
  organizationController.update,
)

export default router
