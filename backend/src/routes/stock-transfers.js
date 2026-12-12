import { Router } from 'express'

import * as stockTransfersController from '../controllers/stock-transfers.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/rbac.js'
import { validate } from '../middleware/validate.js'
import { createStockTransferSchema } from '../validators/stock-transfers.schema.js'

const router = Router()

router.get('/', requireAuth, requirePermission('inventory.transfer'), stockTransfersController.list)
router.post(
  '/',
  requireAuth,
  requirePermission('inventory.transfer'),
  validate(createStockTransferSchema),
  stockTransfersController.create,
)

export default router
