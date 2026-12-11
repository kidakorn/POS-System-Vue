import { Router } from 'express'

import * as categoriesController from '../controllers/categories.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/rbac.js'
import { validate } from '../middleware/validate.js'
import {
  createCategorySchema,
  updateCategorySchema,
} from '../validators/categories.schema.js'

const router = Router()

router.get('/', requireAuth, requirePermission('category.read'), categoriesController.list)
router.post(
  '/',
  requireAuth,
  requirePermission('category.create'),
  validate(createCategorySchema),
  categoriesController.create,
)
router.patch(
  '/:id',
  requireAuth,
  requirePermission('category.update'),
  validate(updateCategorySchema),
  categoriesController.update,
)
router.delete(
  '/:id',
  requireAuth,
  requirePermission('category.delete'),
  categoriesController.remove,
)

export default router
