import * as paymentMethodsService from '../services/payment-methods.service.js'

export async function list(req, res) {
  const methods = await paymentMethodsService.listActivePaymentMethods(req.user.organizationId)
  res.json(methods)
}
