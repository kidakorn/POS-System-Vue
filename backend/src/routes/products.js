import { Router } from 'express'

import * as productsController from '../controllers/products.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/rbac.js'
import { validate } from '../middleware/validate.js'
import { createProductSchema, updateProductSchema } from '../validators/products.schema.js'

const router = Router()

router.get('/', requireAuth, requirePermission('product.read'), productsController.list)
router.post(
  '/',
  requireAuth,
  requirePermission('product.create'),
  validate(createProductSchema),
  productsController.create,
)
router.patch(
  '/:id',
  requireAuth,
  requirePermission('product.update'),
  validate(updateProductSchema),
  productsController.update,
)
router.delete('/:id', requireAuth, requirePermission('product.delete'), productsController.remove)

export default router
