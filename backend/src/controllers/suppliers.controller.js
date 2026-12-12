import * as suppliersService from '../services/suppliers.service.js'

export async function list(req, res) {
  const suppliers = await suppliersService.listSuppliers(req.user.organizationId)
  res.json(suppliers)
}

export async function create(req, res) {
  const supplier = await suppliersService.createSupplier(req.user.organizationId, req.body)
  res.status(201).json(supplier)
}

export async function update(req, res) {
  const supplier = await suppliersService.updateSupplier(
    req.params.id,
    req.user.organizationId,
    req.body,
  )
  res.json(supplier)
}

export async function remove(req, res) {
  await suppliersService.removeSupplier(req.params.id, req.user.organizationId)
  res.status(204).send()
}
