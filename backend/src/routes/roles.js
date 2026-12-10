import { Router } from 'express'

import * as rolesController from '../controllers/roles.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/rbac.js'
import { validate } from '../middleware/validate.js'
import { createRoleSchema, updateRoleSchema } from '../validators/roles.schema.js'

const router = Router()

router.get('/', requireAuth, requirePermission('role.read'), rolesController.list)
router.post(
  '/',
  requireAuth,
  requirePermission('role.create'),
  validate(createRoleSchema),
  rolesController.create,
)
router.patch(
  '/:id',
  requireAuth,
  requirePermission('role.update'),
  validate(updateRoleSchema),
  rolesController.update,
)
router.delete('/:id', requireAuth, requirePermission('role.delete'), rolesController.remove)

export default router
