const express = require("express");

const router = express.Router();

const {
  bulkUploadDoctors,
  bulkImportDoctors,
} = require("../Controller/Bulkupload.controller");

const upload = require("../middleware/bulkUploadMulter");


// =====================================================
// API 1
// EXCEL UPLOAD + VALIDATION
// =====================================================

router.post(
  "/bulk-upload",
  upload.single("file"),
  bulkUploadDoctors,
);


// =====================================================
// API 2
// ACTUAL IMPORT
// =====================================================

router.post(
  "/bulk-import",
  bulkImportDoctors,
);


module.exports = router;