const multer = require("multer");

// =====================================================
// MEMORY STORAGE
// =====================================================
// Excel file ko disk par save nahi karna.
// Direct buffer me milegi.
//
// req.file.buffer
// =====================================================

const storage = multer.memoryStorage();


// =====================================================
// FILE FILTER
// =====================================================

const fileFilter = (req, file, cb) => {
  console.log("Bulk Upload File:", file.originalname);
  console.log("Mime Type:", file.mimetype);

  const allowedExtensions = [".xlsx", ".xls"];

  const fileName = file.originalname.toLowerCase();

  const isExcelFile = allowedExtensions.some((extension) =>
    fileName.endsWith(extension),
  );

  if (!isExcelFile) {
    return cb(
      new Error("Only Excel files (.xlsx, .xls) are allowed"),
    );
  }

  cb(null, true);
};


// =====================================================
// MULTER
// =====================================================

const bulkUpload = multer({
  storage,

  fileFilter,

  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
});


module.exports = bulkUpload;