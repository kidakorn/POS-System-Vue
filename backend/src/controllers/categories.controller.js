import * as categoriesService from '../services/categories.service.js'

export async function list(req, res) {
  const categories = await categoriesService.listCategories(req.user.organizationId)
  res.json(categories)
}

export async function create(req, res) {
  const category = await categoriesService.createCategory(req.user.organizationId, req.body)
  res.status(201).json(category)
}

export async function update(req, res) {
  const category = await categoriesService.updateCategory(
    req.params.id,
    req.user.organizationId,
    req.body,
  )
  res.json(category)
}

export async function remove(req, res) {
  await categoriesService.removeCategory(req.params.id, req.user.organizationId)
  res.status(204).send()
}
