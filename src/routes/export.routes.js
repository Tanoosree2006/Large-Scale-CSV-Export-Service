const express = require("express")
const router = require('express').Router()

const controller = require('../controllers/export.controller')

router.post('/csv', controller.startExport)

router.get('/:exportId/status', controller.getStatus)

router.get('/:exportId/download', controller.downloadExport)

router.delete('/:exportId', controller.cancelExport)

module.exports = router