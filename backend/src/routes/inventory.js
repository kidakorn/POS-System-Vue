import { Router } from 'express'

import * as inventoryController from '../controllers/inventory.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/rbac.js'
import { validate } from '../middleware/validate.js'
import { createMovementSchema } from '../validators/inventory.schema.js'

const router = Router()

router.get('/', requireAuth, requirePermission('inventory.read'), inventoryController.list)
router.get(
  '/movements',
  requireAuth,
  requirePermission('inventory.read'),
  inventoryController.listMovements,
)
router.post(
  '/movements',
  requireAuth,
  requirePermission('inventory.adjust'),
  validate(createMovementSchema),
  inventoryController.createMovement,
)

export default router
