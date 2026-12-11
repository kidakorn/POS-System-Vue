import * as productsService from '../services/products.service.js'

export async function list(req, res) {
  const products = await productsService.listProducts(req.user.organizationId, {
    search: req.query.search,
    categoryId: req.query.categoryId,
    status: req.query.status,
  })
  res.json(products)
}

export async function create(req, res) {
  const product = await productsService.createProduct(req.user.organizationId, req.body)
  res.status(201).json(product)
}

export async function update(req, res) {
  const product = await productsService.updateProduct(
    req.params.id,
    req.user.organizationId,
    req.body,
  )
  res.json(product)
}

export async function remove(req, res) {
  await productsService.removeProduct(req.params.id, req.user.organizationId)
  res.status(204).send()
}
