const exportService = require("../services/export.service")

exports.startExport = async (req, res) => {

 const job = await exportService.createExport(req.query)

 res.status(202).json({
  exportId: job.exportId,
  status: job.status
 })
}

exports.getStatus = (req, res) => {

 const job = exportService.getStatus(req.params.exportId)

 if (!job) {
  return res.status(404).send()
 }

 res.json(job)
}

exports.downloadExport = (req, res) => {
 exportService.downloadFile(req, res)
}

exports.cancelExport = (req, res) => {

 const success = exportService.cancelExport(req.params.exportId)

 if (!success) {
  return res.status(404).send()
 }

 res.status(204).send()
}