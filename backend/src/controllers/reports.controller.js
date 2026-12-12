import * as reportsService from '../services/reports.service.js'

export async function dashboard(req, res) {
  const data = await reportsService.getDashboard(req.user.organizationId)
  res.json(data)
}

export async function salesReport(req, res) {
  const data = await reportsService.getSalesReport(req.user.organizationId, {
    from: req.query.from,
    to: req.query.to,
    branchId: req.query.branchId,
  })
  res.json(data)
}
