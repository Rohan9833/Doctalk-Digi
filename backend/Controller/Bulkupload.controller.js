const XLSX = require("xlsx");
const Doctor = require("../Model/DoctorModel");

// ============================================================
// API 1
// BULK UPLOAD + READ EXCEL
// ============================================================

exports.bulkUploadDoctors = async (req, res) => {
  try {
    // ========================================================
    // 1. CHECK FILE
    // ========================================================

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Excel file is required",
      });
    }

    // ========================================================
    // 2. CHECK FILE TYPE
    // ========================================================

    const allowedExtensions = [".xlsx", ".xls"];

    const fileName = req.file.originalname.toLowerCase();

    const isExcelFile = allowedExtensions.some((extension) =>
      fileName.endsWith(extension),
    );

    if (!isExcelFile) {
      return res.status(400).json({
        success: false,
        message: "Only Excel files (.xlsx, .xls) are allowed",
      });
    }

    // ========================================================
    // 3. READ EXCEL FILE
    // ========================================================

    let workbook;

    try {
      workbook = XLSX.read(req.file.buffer, {
        type: "buffer",
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: "Unable to read Excel file",
        error: error.message,
      });
    }

    // ========================================================
    // 4. CHECK SHEETS
    // ========================================================

    const sheetNames = workbook.SheetNames;

    if (!sheetNames || sheetNames.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Excel file does not contain any sheet",
      });
    }

    // ========================================================
    // 5. USE FIRST SHEET
    // ========================================================

    const sheetName = sheetNames[0];

    const worksheet = workbook.Sheets[sheetName];

    if (!worksheet) {
      return res.status(400).json({
        success: false,
        message: "Unable to read the first Excel sheet",
      });
    }

    // ========================================================
    // 6. CONVERT EXCEL → JSON
    // ========================================================

    const rows = XLSX.utils.sheet_to_json(worksheet, {
      defval: "",
      raw: false,
    });

    // ========================================================
    // 7. CHECK EMPTY EXCEL
    // ========================================================

    if (!rows.length) {
      return res.status(400).json({
        success: false,
        message: "Excel file is empty",
        sheetName,
      });
    }

    // ========================================================
    // 8. GET HEADERS
    // ========================================================

    const headers = Object.keys(rows[0]);

    // ========================================================
    // 9. CHECK IF HEADERS EXIST
    // ========================================================

    if (!headers.length) {
      return res.status(400).json({
        success: false,
        message: "Excel file does not contain any columns",
      });
    }

    // ========================================================
    // 10. PROCESS ROWS
    // ========================================================

    const processedRows = [];

    const emptyRows = [];

    const duplicateRows = [];

    const seenRows = new Set();

    rows.forEach((row, index) => {
      const rowNumber = index + 2;

      // ======================================================
      // CHECK EMPTY ROW
      // ======================================================

      const isEmptyRow = headers.every((header) => {
        const value = row[header];

        return (
          value === undefined || value === null || String(value).trim() === ""
        );
      });

      // ======================================================
      // EMPTY ROW
      // ======================================================

      if (isEmptyRow) {
        emptyRows.push({
          rowNumber,
          row,
        });

        return;
      }

      // ======================================================
      // CREATE DUPLICATE KEY
      // ======================================================

      const duplicateKey = headers
        .map((header) => {
          const value = row[header];

          return String(value ?? "")
            .trim()
            .toLowerCase();
        })
        .join("|");

      // ======================================================
      // DUPLICATE ROW
      // ======================================================

      if (seenRows.has(duplicateKey)) {
        duplicateRows.push({
          rowNumber,
          row,
        });
      } else {
        seenRows.add(duplicateKey);
      }

      // ======================================================
      // KEEP RAW ROW
      // ======================================================

      processedRows.push({
        rowNumber,
        data: row,
      });
    });

    // ========================================================
    // 11. CALCULATE SUMMARY
    // ========================================================

    const totalRows = rows.length;

    const emptyRowCount = emptyRows.length;

    const duplicateRowCount = duplicateRows.length;

    const dataRows = processedRows.length;

    const validRawRows = dataRows - duplicateRowCount;

    // ========================================================
    // 12. RESPONSE
    // ========================================================

    return res.status(200).json({
      success: true,

      message: "Excel file uploaded and read successfully",

      // ======================================================
      // FILE INFORMATION
      // ======================================================

      file: {
        originalName: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype,
      },

      // ======================================================
      // SHEET INFORMATION
      // ======================================================

      sheet: {
        name: sheetName,
        totalSheets: sheetNames.length,
        allSheets: sheetNames,
      },

      // ======================================================
      // EXCEL COLUMNS
      // ======================================================

      headers,

      // ======================================================
      // SUMMARY
      // ======================================================

      summary: {
        totalRows,

        totalColumns: headers.length,

        dataRows,

        emptyRows: emptyRowCount,

        duplicateRows: duplicateRowCount,

        validRows: validRawRows,
      },

      // ======================================================
      // DATA
      // ======================================================

      data: {
        rows: processedRows,

        emptyRows,

        duplicates: duplicateRows,
      },
    });
  } catch (error) {
    console.error("Bulk Upload Doctors Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process Excel file",
      error: error.message,
    });
  }
};

// ============================================================
// GENERATE UNIQUE PAGE SLUG
// ============================================================

const generatePageSlug = (name, doctorId) => {
  const nameSlug = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

  const idSlug = String(doctorId || "")
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "");

  return `${nameSlug}-${idSlug}`;
};

// ============================================================
// API 2
// ACTUAL IMPORT INTO DOCTOR COLLECTION
// ============================================================

exports.bulkImportDoctors = async (req, res) => {
  try {
    console.log("==========================================");
    console.log("BULK IMPORT DOCTORS");
    console.log("==========================================");

    // ==========================================================
    // 1. CHECK REQUEST BODY
    // ==========================================================

    const { rows, mapping } = req.body;

    if (!rows || !Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Doctor data is required",
      });
    }

    if (!mapping || typeof mapping !== "object") {
      return res.status(400).json({
        success: false,
        message: "Field mapping is required",
      });
    }

    console.log("Total Rows:", rows.length);
    console.log("Mapping:", mapping);

    // ==========================================================
    // 2. REQUIRED MAPPINGS
    // ==========================================================
    //
    // doctorId is required because Doctor model requires it.
    //
    // ==========================================================

    const requiredFields = [
      "doctorId",
      "doctorName",
      "specialty",
      "clinicHospital",
      "city",
      "mobile",
      "email",
    ];

    const missingMappings = requiredFields.filter((field) => !mapping[field]);

    if (missingMappings.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Required doctor fields are not mapped",
        missingMappings,
      });
    }

    // ==========================================================
    // 3. CREATE DOCTOR DOCUMENTS
    // ==========================================================

    const doctorsToInsert = [];

    const importErrors = [];

    // ==========================================================
    // 4. PROCESS EACH ROW
    // ==========================================================

    rows.forEach((row, index) => {
      const rowNumber = row.rowNumber || index + 2;

      const data = row.data || row;

      // ========================================================
      // GET MAPPED VALUES
      // ========================================================

      const doctorId = String(data[mapping.doctorId] || "").trim();

      const doctorName = String(data[mapping.doctorName] || "").trim();

      const specialty = String(data[mapping.specialty] || "").trim();

      const clinicHospital = String(data[mapping.clinicHospital] || "").trim();

      const city = String(data[mapping.city] || "").trim();

      const mobile = String(data[mapping.mobile] || "").trim();

      const email = String(data[mapping.email] || "")
        .trim()
        .toLowerCase();

      // ========================================================
      // OPTIONAL FIELDS
      // ========================================================

      const qualification = mapping.qualification
        ? String(data[mapping.qualification] || "").trim()
        : "";

      const registrationNo = mapping.registrationNo
        ? String(data[mapping.registrationNo] || "").trim()
        : "";

      const address = mapping.address
        ? String(data[mapping.address] || "").trim()
        : "";

      const state = mapping.state
        ? String(data[mapping.state] || "").trim()
        : "";

      // ========================================================
      // VALIDATION
      // ========================================================

      const errors = [];

      if (!doctorId) {
        errors.push("Doctor ID is required");
      }

      if (!doctorName) {
        errors.push("Doctor Name is required");
      }

      if (!specialty) {
        errors.push("Specialty is required");
      }

      if (!clinicHospital) {
        errors.push("Clinic / Hospital is required");
      }

      if (!city) {
        errors.push("City is required");
      }

      if (!mobile) {
        errors.push("Mobile is required");
      }

      if (!email) {
        errors.push("Email is required");
      }

      // ========================================================
      // MOBILE VALIDATION
      // ========================================================

      if (mobile && !/^[0-9]{10}$/.test(mobile)) {
        errors.push("Mobile must contain exactly 10 digits");
      }

      // ========================================================
      // EMAIL VALIDATION
      // ========================================================

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push("Invalid email format");
      }

      // ========================================================
      // INVALID ROW
      // ========================================================

      if (errors.length > 0) {
        importErrors.push({
          rowNumber,
          doctorId,
          doctorName,
          email,
          mobile,
          errors,
        });

        return;
      }

      // ========================================================
      // GENERATE PAGE SLUG
      // ========================================================
      //
      // IMPORTANT:
      //
      // insertMany() ke time Doctor pre-save hook par depend
      // nahi karenge.
      //
      // Yaha explicitly pageSlug create kar rahe hain.
      //
      // Example:
      //
      // Dr. Rahul Sharma
      // DOC-0001
      //
      // => dr-rahul-sharma-doc-0001
      //
      // ========================================================

      const pageSlug = generatePageSlug(doctorName, doctorId);

      // ========================================================
      // CREATE DOCTOR OBJECT
      // ========================================================

      const doctor = {
        // ======================================================
        // IDENTITY
        // ======================================================

        doctorId,

        name: doctorName,

        photo: null,

        specialty,

        qualification: qualification || null,

        registrationNo: registrationNo || null,

        // ======================================================
        // CONTACT
        // ======================================================

        email,

        mobile,

        address: address || null,

        // ======================================================
        // CLINIC
        // ======================================================

        clinic: clinicHospital,

        city,

        state: state || null,

        // ======================================================
        // CONSENT
        // ======================================================

        consentStatus: "not_sent",

        consentToken: null,

        consentTokenExpiry: null,

        consentSentAt: null,

        consentAcceptedAt: null,

        consentIp: null,

        consentGiven: false,

        // ======================================================
        // EMAIL
        // ======================================================

        emailConfirmed: false,

        // ======================================================
        // IMAGE
        // ======================================================

        imageFilePath: [],

        // ======================================================
        // DOCTOR PAGE
        // ======================================================

        // IMPORTANT:
        // Explicitly generated here.
        pageSlug,

        pageUrl: null,

        pageStatus: "draft",

        // ======================================================
        // QR
        // ======================================================

        qrCode: null,

        qrCodeSvg: null,

        shortUrl: null,

        qrStatus: "not_generated",

        // ======================================================
        // AI VIDEOS
        // ======================================================

        videos: {
          opening: null,

          q1: null,

          q2: null,

          q3: null,

          q4: null,

          q5: null,

          resultGood: null,

          resultBad: null,

          resultBest: null,

          cancel: null,
        },

        videoStatus: "pending",

        // ======================================================
        // STATS
        // ======================================================

        totalScans: 0,

        uniqueScans: 0,

        quizAttempts: 0,

        completions: 0,

        lastScanned: null,

        // ======================================================
        // PERFORMANCE
        // ======================================================

        avgScore: 0,

        completionRate: 0,

        engagementRate: 0,

        performanceScore: 0,

        uniqueCompletions: 0,

        // ======================================================
        // RELATIONS
        // ======================================================

        campaign: [],

        mr: null,

        // ======================================================
        // STATUS
        // ======================================================

        status: "active",
      };

      // ========================================================
      // PUSH TO INSERT ARRAY
      // ========================================================

      doctorsToInsert.push({
        rowNumber,
        doctor,
      });
    });

    // ==========================================================
    // 5. IF NOTHING VALID
    // ==========================================================

    if (doctorsToInsert.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid doctors available for import",

        summary: {
          totalRows: rows.length,

          validRows: 0,

          errorRows: importErrors.length,

          importedRows: 0,
        },

        errors: importErrors,
      });
    }

    // ==========================================================
    // 6. PREPARE VALUES FOR DATABASE DUPLICATE CHECK
    // ==========================================================

    const doctorIds = doctorsToInsert
      .map((item) => item.doctor.doctorId)
      .filter(Boolean);

    const emails = doctorsToInsert
      .map((item) => item.doctor.email)
      .filter(Boolean);

    const mobiles = doctorsToInsert
      .map((item) => item.doctor.mobile)
      .filter(Boolean);

    const pageSlugs = doctorsToInsert
      .map((item) => item.doctor.pageSlug)
      .filter(Boolean);

    // ==========================================================
    // 7. CHECK DATABASE DUPLICATES
    // ==========================================================
    //
    // We check:
    //
    // 1. doctorId
    // 2. email
    // 3. mobile
    // 4. pageSlug
    //
    // ==========================================================

    const existingDoctors = await Doctor.find({
      $or: [
        {
          doctorId: {
            $in: doctorIds,
          },
        },

        {
          email: {
            $in: emails,
          },
        },

        {
          mobile: {
            $in: mobiles,
          },
        },

        {
          pageSlug: {
            $in: pageSlugs,
          },
        },
      ],
    }).lean();

    // ==========================================================
    // 8. CREATE EXISTING VALUE SETS
    // ==========================================================

    const existingDoctorIds = new Set(
      existingDoctors
        .map((doctor) => doctor.doctorId)
        .filter(Boolean)
        .map((id) => String(id).trim().toLowerCase()),
    );

    const existingEmails = new Set(
      existingDoctors
        .map((doctor) => doctor.email)
        .filter(Boolean)
        .map((email) => String(email).trim().toLowerCase()),
    );

    const existingMobiles = new Set(
      existingDoctors
        .map((doctor) => doctor.mobile)
        .filter(Boolean)
        .map((mobile) => String(mobile).trim()),
    );

    const existingPageSlugs = new Set(
      existingDoctors
        .map((doctor) => doctor.pageSlug)
        .filter(Boolean)
        .map((slug) => String(slug).trim().toLowerCase()),
    );

    // ==========================================================
    // 9. REMOVE DUPLICATES
    // ==========================================================

    const finalDoctors = [];

    const duplicateRows = [];

    // Excel ke andar duplicates check karne ke liye
    const seenDoctorIds = new Set();

    const seenEmails = new Set();

    const seenMobiles = new Set();

    const seenPageSlugs = new Set();

    // ==========================================================
    // 10. PROCESS DUPLICATE CHECK
    // ==========================================================

    doctorsToInsert.forEach((item) => {
      const { rowNumber, doctor } = item;

      const duplicateReasons = [];

      const normalizedDoctorId = String(doctor.doctorId).trim().toLowerCase();

      const normalizedEmail = String(doctor.email).trim().toLowerCase();

      const normalizedMobile = String(doctor.mobile).trim();

      const normalizedPageSlug = String(doctor.pageSlug).trim().toLowerCase();

      // ========================================================
      // DATABASE DUPLICATE
      // ========================================================

      if (existingDoctorIds.has(normalizedDoctorId)) {
        duplicateReasons.push("Doctor ID already exists");
      }

      if (existingEmails.has(normalizedEmail)) {
        duplicateReasons.push("Email already exists");
      }

      if (existingMobiles.has(normalizedMobile)) {
        duplicateReasons.push("Mobile already exists");
      }

      if (existingPageSlugs.has(normalizedPageSlug)) {
        duplicateReasons.push("Page slug already exists");
      }

      // ========================================================
      // DUPLICATE INSIDE EXCEL
      // ========================================================

      if (seenDoctorIds.has(normalizedDoctorId)) {
        duplicateReasons.push("Duplicate Doctor ID in uploaded file");
      }

      if (seenEmails.has(normalizedEmail)) {
        duplicateReasons.push("Duplicate email in uploaded file");
      }

      if (seenMobiles.has(normalizedMobile)) {
        duplicateReasons.push("Duplicate mobile in uploaded file");
      }

      if (seenPageSlugs.has(normalizedPageSlug)) {
        duplicateReasons.push("Duplicate page slug in uploaded file");
      }

      // ========================================================
      // DUPLICATE FOUND
      // ========================================================

      if (duplicateReasons.length > 0) {
        duplicateRows.push({
          rowNumber,

          doctorId: doctor.doctorId,

          doctorName: doctor.name,

          email: doctor.email,

          mobile: doctor.mobile,

          pageSlug: doctor.pageSlug,

          reasons: duplicateReasons,
        });

        return;
      }

      // ========================================================
      // MARK AS SEEN
      // ========================================================

      seenDoctorIds.add(normalizedDoctorId);

      seenEmails.add(normalizedEmail);

      seenMobiles.add(normalizedMobile);

      seenPageSlugs.add(normalizedPageSlug);

      // ========================================================
      // ADD TO FINAL INSERT ARRAY
      // ========================================================

      finalDoctors.push(doctor);
    });

    // ==========================================================
    // 11. IF ALL ROWS ARE DUPLICATES
    // ==========================================================

    if (finalDoctors.length === 0) {
      return res.status(400).json({
        success: false,

        message:
          "No new doctors available for import. All valid rows already exist or are duplicates.",

        summary: {
          totalRows: rows.length,

          validRows: doctorsToInsert.length,

          errorRows: importErrors.length,

          duplicateRows: duplicateRows.length,

          importedRows: 0,
        },

        data: {
          imported: [],

          errors: importErrors,

          duplicates: duplicateRows,
        },
      });
    }

    // ==========================================================
    // 12. INSERT INTO MONGODB
    // ==========================================================

    let insertedDoctors = [];

    if (finalDoctors.length > 0) {
      console.log("Final Doctors To Insert:", finalDoctors.length);

      console.log(
        "Page Slugs:",
        finalDoctors.map((doctor) => doctor.pageSlug),
      );

      insertedDoctors = await Doctor.insertMany(finalDoctors, {
        ordered: true,
      });
    }

    // ==========================================================
    // 13. RESPONSE
    // ==========================================================

    return res.status(200).json({
      success: true,

      message: "Doctors imported successfully",

      summary: {
        totalRows: rows.length,

        validRows: doctorsToInsert.length,

        errorRows: importErrors.length,

        duplicateRows: duplicateRows.length,

        importedRows: insertedDoctors.length,
      },

      data: {
        imported: insertedDoctors,

        errors: importErrors,

        duplicates: duplicateRows,
      },
    });
  } catch (error) {
    console.error("Bulk Import Doctors Error:", error);

    return res.status(500).json({
      success: false,

      message: "Failed to import doctors",

      error: error.message,
    });
  }
};
