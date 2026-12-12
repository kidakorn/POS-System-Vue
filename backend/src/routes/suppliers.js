import { Router } from 'express'

import * as suppliersController from '../controllers/suppliers.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/rbac.js'
import { validate } from '../middleware/validate.js'
import { createSupplierSchema, updateSupplierSchema } from '../validators/suppliers.schema.js'

const router = Router()

router.get('/', requireAuth, requirePermission('supplier.read'), suppliersController.list)
router.post(
  '/',
  requireAuth,
  requirePermission('supplier.create'),
  validate(createSupplierSchema),
  suppliersController.create,
)
router.patch(
  '/:id',
  requireAuth,
  requirePermission('supplier.update'),
  validate(updateSupplierSchema),
  suppliersController.update,
)
router.delete('/:id', requireAuth, requirePermission('supplier.delete'), suppliersController.remove)

export default router
