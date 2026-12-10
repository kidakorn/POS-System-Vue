import { Router } from 'express'

import * as usersController from '../controllers/users.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/rbac.js'
import { validate } from '../middleware/validate.js'
import { createUserSchema, updateUserSchema } from '../validators/users.schema.js'

const router = Router()

router.get('/', requireAuth, requirePermission('user.read'), usersController.list)
router.post(
  '/',
  requireAuth,
  requirePermission('user.create'),
  validate(createUserSchema),
  usersController.create,
)
router.patch(
  '/:id',
  requireAuth,
  requirePermission('user.update'),
  validate(updateUserSchema),
  usersController.update,
)
router.delete('/:id', requireAuth, requirePermission('user.delete'), usersController.remove)

export default router
