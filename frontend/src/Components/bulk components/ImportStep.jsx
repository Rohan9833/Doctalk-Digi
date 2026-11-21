import React, { useState } from "react";
import axios from "axios";

import {
  FaArrowLeft,
  FaCheckCircle,
  FaCloudUploadAlt,
  FaExclamationCircle,
  FaSpinner,
} from "react-icons/fa";

function ImportStep({
  uploadData,
  mapping,
  onBack,
  onFinish,
}) {
  const [status, setStatus] = useState("ready");

  const [importResult, setImportResult] =
    useState(null);

  const [errorMessage, setErrorMessage] =
    useState("");

  // ==========================================================
  // START IMPORT
  // ==========================================================

  const handleImport = async () => {
    try {
      setStatus("importing");

      setErrorMessage("");

      // ======================================================
      // CHECK ROWS
      // ======================================================

      if (
        !uploadData?.data?.rows?.length
      ) {
        throw new Error(
          "No doctor records available for import",
        );
      }

      // ======================================================
      // CHECK MAPPING
      // ======================================================

      if (
        !mapping ||
        typeof mapping !== "object"
      ) {
        throw new Error(
          "Doctor field mapping is missing",
        );
      }

      // ======================================================
      // REQUIRED MAPPING
      // ======================================================

      const requiredFields = [
        "doctorId",
        "doctorName",
        "specialty",
        "clinicHospital",
        "city",
        "mobile",
        "email",
      ];

      const missingMappings =
        requiredFields.filter(
          (field) => !mapping[field],
        );

      if (
        missingMappings.length > 0
      ) {
        throw new Error(
          `Required fields are not mapped: ${missingMappings.join(
            ", ",
          )}`,
        );
      }

      // ======================================================
      // REQUEST BODY
      // ======================================================

      const requestData = {
        rows:
          uploadData.data.rows,

        mapping,
      };

      console.log(
        "======================================",
      );

      console.log(
        "BULK IMPORT REQUEST",
      );

      console.log(
        "======================================",
      );

      console.log(
        "Rows:",
        requestData.rows,
      );

      console.log(
        "Mapping:",
        requestData.mapping,
      );

      // ======================================================
      // SAME API
      // ======================================================

      const response =
        await axios.post(
          "/api/bulk/bulk-import",
          requestData,
        );

      console.log(
        "Bulk Import Response:",
        response.data,
      );

      // ======================================================
      // SUCCESS
      // ======================================================

      if (
        response.data?.success
      ) {
        setImportResult(
          response.data,
        );

        setStatus("success");
      } else {
        setErrorMessage(
          response.data?.message ||
            "Doctor import failed",
        );

        setStatus("error");
      }
    } catch (error) {
      console.error(
        "========== BULK IMPORT ERROR ==========",
      );

      console.error(
        "Status:",
        error.response?.status,
      );

      console.error(
        "Response:",
        error.response?.data,
      );

      console.error(
        "Full Error:",
        error,
      );

      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Failed to import doctors",
      );

      setStatus("error");
    }
  };

  // ==========================================================
  // IMPORTING STATE
  // ==========================================================

  if (status === "importing") {
    return (
      <div className="flex justify-center">
        <div className="w-full max-w-2xl bg-white border border-gray-200 rounded-2xl shadow-sm p-10 text-center">

          <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 flex items-center justify-center">
            <FaSpinner
              className="text-indigo-600 animate-spin"
              size={28}
            />
          </div>

          <h2 className="text-xl font-semibold text-gray-800 mt-6">
            Importing Doctors
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            Please wait while we import the
            validated doctor records into Doctalk.
          </p>

          <div className="mt-8">
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-600 rounded-full w-2/3 animate-pulse" />
            </div>

            <p className="text-xs text-gray-400 mt-3">
              Processing doctor records...
            </p>
          </div>

          <p className="text-xs text-gray-400 mt-6">
            Please do not close or refresh this page.
          </p>
        </div>
      </div>
    );
  }

  // ==========================================================
  // SUCCESS STATE
  // ==========================================================

  if (status === "success") {
    const summary =
      importResult?.summary || {};

    const importedDoctors =
      importResult?.data?.imported ||
      [];

    const skippedDoctors =
      importResult?.data?.skipped ||
      importResult?.data?.duplicates ||
      [];

    const errorDoctors =
      importResult?.data?.errors ||
      [];

    const total =
      summary.totalRows ??
      uploadData?.data?.rows?.length ??
      0;

    const imported =
      summary.imported ??
      importedDoctors.length ??
      0;

    const skipped =
      summary.skipped ??
      summary.duplicateRows ??
      skippedDoctors.length ??
      0;

    const failed =
      summary.failed ??
      summary.errorRows ??
      errorDoctors.length ??
      0;

    return (
      <div className="flex justify-center">
        <div className="w-full max-w-5xl bg-white border border-gray-200 rounded-2xl shadow-sm p-10">

          {/* ==================================================
              SUCCESS HEADER
          ================================================== */}

          <div className="text-center">

            <div className="w-16 h-16 mx-auto rounded-full bg-green-50 flex items-center justify-center">
              <FaCheckCircle
                className="text-green-600"
                size={32}
              />
            </div>

            <h2 className="text-xl font-semibold text-gray-800 mt-6">
              Import Completed
            </h2>

            <p className="text-sm text-gray-500 mt-2">
              Doctor records have been processed successfully.
            </p>
          </div>

          {/* ==================================================
              SUMMARY
          ================================================== */}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-8">

            <ResultCard
              title="Total Records"
              value={total}
            />

            <ResultCard
              title="Imported"
              value={imported}
              success
            />

            <ResultCard
              title="Skipped"
              value={skipped}
            />

            <ResultCard
              title="Failed"
              value={failed}
              danger={failed > 0}
            />

          </div>

          {/* ==================================================
              SUCCESS MESSAGE
          ================================================== */}

          <div className="mt-6 p-4 rounded-xl bg-green-50 border border-green-100">

            <div className="flex gap-3">

              <FaCheckCircle
                className="text-green-600 mt-0.5 shrink-0"
                size={15}
              />

              <div>

                <p className="text-sm font-medium text-green-700">
                  Import process completed
                </p>

                <p className="text-xs text-green-600 mt-1">
                  Successfully imported{" "}
                  <strong>
                    {imported}
                  </strong>{" "}
                  doctor record(s).
                </p>

              </div>

            </div>

          </div>

          {/* ==================================================
              SKIPPED DOCTORS
          ================================================== */}

          {skippedDoctors.length > 0 && (
            <div className="mt-6">

              <div className="flex items-center gap-2 mb-3">

                <FaExclamationCircle
                  className="text-orange-500"
                  size={16}
                />

                <h3 className="text-sm font-semibold text-gray-800">
                  Skipped Doctors
                </h3>

              </div>

              <p className="text-xs text-gray-500 mb-4">
                These doctor records were not imported because
                they already exist in the system or were
                duplicated inside the uploaded Excel file.
              </p>

              <div className="space-y-4">

                {skippedDoctors.map(
                  (item, index) => {

                    const doctor =
                      item.doctor || item;

                    const reasons =
                      item.reasons || [];

                    return (
                      <div
                        key={`${item.rowNumber || index}-${doctor.doctorId || index}`}
                        className="border border-orange-200 rounded-xl overflow-hidden"
                      >

                        {/* ==================================
                            DOCTOR HEADER
                        ================================== */}

                        <div className="px-5 py-4 bg-orange-50 border-b border-orange-100">

                          <div className="flex items-center justify-between gap-4">

                            <div>

                              <p className="text-sm font-semibold text-gray-800">
                                {doctor.name ||
                                  item.doctorName ||
                                  "Unnamed Doctor"}
                              </p>

                              <p className="text-xs text-gray-500 mt-1">
                                Excel Row:{" "}
                                {item.rowNumber ||
                                  "-"}
                              </p>

                            </div>

                            <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-medium">
                              Skipped
                            </span>

                          </div>

                        </div>

                        {/* ==================================
                            FULL DOCTOR DATA
                        ================================== */}

                        <div className="p-5">

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

                            <DoctorData
                              label="Doctor ID"
                              value={
                                doctor.doctorId
                              }
                            />

                            <DoctorData
                              label="Doctor Name"
                              value={
                                doctor.name
                              }
                            />

                            <DoctorData
                              label="Specialty"
                              value={
                                doctor.specialty
                              }
                            />

                            <DoctorData
                              label="Qualification"
                              value={
                                doctor.qualification
                              }
                            />

                            <DoctorData
                              label="Registration No"
                              value={
                                doctor.registrationNo
                              }
                            />

                            <DoctorData
                              label="Email"
                              value={
                                doctor.email
                              }
                            />

                            <DoctorData
                              label="Mobile"
                              value={
                                doctor.mobile
                              }
                            />

                            <DoctorData
                              label="Address"
                              value={
                                doctor.address
                              }
                            />

                            <DoctorData
                              label="Clinic"
                              value={
                                doctor.clinic
                              }
                            />

                            <DoctorData
                              label="City"
                              value={
                                doctor.city
                              }
                            />

                            <DoctorData
                              label="State"
                              value={
                                doctor.state
                              }
                            />

                            <DoctorData
                              label="Page Slug"
                              value={
                                doctor.pageSlug
                              }
                            />

                            <DoctorData
                              label="Page Status"
                              value={
                                doctor.pageStatus
                              }
                            />

                            <DoctorData
                              label="QR Status"
                              value={
                                doctor.qrStatus
                              }
                            />

                            <DoctorData
                              label="Video Status"
                              value={
                                doctor.videoStatus
                              }
                            />

                            <DoctorData
                              label="Doctor Status"
                              value={
                                doctor.status
                              }
                            />

                          </div>

                          {/* ==================================
                              SKIP REASONS
                          ================================== */}

                          {reasons.length > 0 && (
                            <div className="mt-5 p-4 rounded-lg bg-orange-50 border border-orange-100">

                              <p className="text-xs font-semibold text-orange-700">
                                Why this doctor was skipped
                              </p>

                              <ul className="mt-2 space-y-1">

                                {reasons.map(
                                  (
                                    reason,
                                    reasonIndex,
                                  ) => (
                                    <li
                                      key={
                                        reasonIndex
                                      }
                                      className="text-xs text-orange-600 flex gap-2"
                                    >
                                      <span>
                                        •
                                      </span>

                                      <span>
                                        {reason}
                                      </span>
                                    </li>
                                  ),
                                )}

                              </ul>

                            </div>
                          )}

                        </div>

                      </div>
                    );
                  },
                )}

              </div>

            </div>
          )}

          {/* ==================================================
              FAILED RECORDS
          ================================================== */}

          {errorDoctors.length > 0 && (
            <div className="mt-6">

              <div className="flex items-center gap-2 mb-3">

                <FaExclamationCircle
                  className="text-red-500"
                  size={16}
                />

                <h3 className="text-sm font-semibold text-gray-800">
                  Failed Records
                </h3>

              </div>

              <div className="space-y-3">

                {errorDoctors.map(
                  (item, index) => (
                    <div
                      key={`${item.rowNumber || index}-error`}
                      className="border border-red-200 rounded-xl p-4 bg-red-50"
                    >

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

                        <DoctorData
                          label="Excel Row"
                          value={
                            item.rowNumber
                          }
                        />

                        <DoctorData
                          label="Doctor ID"
                          value={
                            item.doctorId
                          }
                        />

                        <DoctorData
                          label="Doctor Name"
                          value={
                            item.doctorName
                          }
                        />

                        <DoctorData
                          label="Specialty"
                          value={
                            item.specialty
                          }
                        />

                        <DoctorData
                          label="Qualification"
                          value={
                            item.qualification
                          }
                        />

                        <DoctorData
                          label="Registration No"
                          value={
                            item.registrationNo
                          }
                        />

                        <DoctorData
                          label="Email"
                          value={
                            item.email
                          }
                        />

                        <DoctorData
                          label="Mobile"
                          value={
                            item.mobile
                          }
                        />

                        <DoctorData
                          label="Address"
                          value={
                            item.address
                          }
                        />

                        <DoctorData
                          label="Clinic"
                          value={
                            item.clinic
                          }
                        />

                        <DoctorData
                          label="City"
                          value={
                            item.city
                          }
                        />

                        <DoctorData
                          label="State"
                          value={
                            item.state
                          }
                        />

                      </div>

                      {item.errors?.length >
                        0 && (
                        <div className="mt-4">

                          <p className="text-xs font-semibold text-red-700">
                            Validation Errors
                          </p>

                          <ul className="mt-2 space-y-1">

                            {item.errors.map(
                              (
                                error,
                                errorIndex,
                              ) => (
                                <li
                                  key={
                                    errorIndex
                                  }
                                  className="text-xs text-red-600"
                                >
                                  • {error}
                                </li>
                              ),
                            )}

                          </ul>

                        </div>
                      )}

                    </div>
                  ),
                )}

              </div>

            </div>
          )}

          {/* ==================================================
              FINISH
          ================================================== */}

          <div className="flex justify-center mt-8">

            <button
              type="button"
              onClick={onFinish}
              className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
            >
              Finish
            </button>

          </div>

        </div>
      </div>
    );
  }

  // ==========================================================
  // ERROR STATE
  // ==========================================================

  if (status === "error") {
    return (
      <div className="flex justify-center">

        <div className="w-full max-w-2xl bg-white border border-gray-200 rounded-2xl shadow-sm p-10 text-center">

          <div className="w-16 h-16 mx-auto rounded-full bg-red-50 flex items-center justify-center">
            <FaExclamationCircle
              className="text-red-500"
              size={30}
            />
          </div>

          <h2 className="text-xl font-semibold text-gray-800 mt-6">
            Import Failed
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            {errorMessage ||
              "Something went wrong while importing the doctor records."}
          </p>

          <div className="flex justify-center gap-3 mt-7">

            <button
              type="button"
              onClick={() => {
                setErrorMessage("");
                setStatus("ready");
              }}
              className="px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
            >
              Try Again
            </button>

            <button
              type="button"
              onClick={onBack}
              className="px-5 py-2.5 border border-gray-300 bg-white text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition"
            >
              Back to Mapping
            </button>

          </div>

        </div>

      </div>
    );
  }

  // ==========================================================
  // READY STATE
  // ==========================================================

  const totalRows =
    uploadData?.summary?.totalRows ||
    uploadData?.data?.rows?.length ||
    0;

  const mappedFields =
    Object.keys(mapping || {}).filter(
      (key) => mapping[key],
    ).length;

  return (
    <div className="space-y-6">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div>

        <h2 className="text-lg font-semibold text-gray-800">
          Step 5: Import Doctors
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Your data is ready. Start the import to add
          the doctors to Doctalk.
        </p>

      </div>

      {/* ======================================================
          MAIN CARD
      ====================================================== */}

      <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-sm p-8">

        {/* ICON */}

        <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 flex items-center justify-center">

          <FaCloudUploadAlt
            className="text-indigo-600"
            size={30}
          />

        </div>

        {/* TITLE */}

        <div className="text-center mt-5">

          <h3 className="text-xl font-semibold text-gray-800">
            Ready to Import
          </h3>

          <p className="text-sm text-gray-500 mt-2">
            Your file has been validated, mapped and
            reviewed successfully.
          </p>

        </div>

        {/* ==================================================
            SUMMARY
        ================================================== */}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">

          <ResultCard
            title="Records Ready"
            value={totalRows}
          />

          <ResultCard
            title="Fields Mapped"
            value={`${mappedFields}`}
          />

          <ResultCard
            title="Validation"
            value="Passed"
            success
          />

        </div>

        {/* ==================================================
            WARNING
        ================================================== */}

        <div className="mt-7 p-4 rounded-xl bg-orange-50 border border-orange-100">

          <div className="flex gap-3">

            <FaExclamationCircle
              className="text-orange-500 mt-0.5 shrink-0"
              size={15}
            />

            <div>

              <p className="text-sm font-medium text-orange-700">
                Before you continue
              </p>

              <p className="text-xs text-orange-600 mt-1">
                Once the import starts, valid doctor
                records will be added to the system.
                Existing or duplicate doctors will be
                skipped and shown after import.
              </p>

            </div>

          </div>

        </div>

        {/* ==================================================
            ACTIONS
        ================================================== */}

        <div className="flex items-center justify-between mt-8">

          {/* BACK */}

          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 bg-white text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition"
          >
            <FaArrowLeft size={12} />
            Back
          </button>

          {/* IMPORT */}

          <button
            type="button"
            onClick={handleImport}
            className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
          >
            <FaCloudUploadAlt size={14} />
            Start Import
          </button>

        </div>

      </div>

    </div>
  );
}

// ==========================================================
// DOCTOR DATA COMPONENT
// ==========================================================

function DoctorData({
  label,
  value,
}) {
  const displayValue =
    value === null ||
    value === undefined ||
    value === ""
      ? "-"
      : String(value);

  return (
    <div className="bg-gray-50 border border-gray-100 rounded-lg p-3">

      <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">
        {label}
      </p>

      <p className="text-sm text-gray-700 mt-1 break-words">
        {displayValue}
      </p>

    </div>
  );
}

// ==========================================================
// RESULT CARD
// ==========================================================

function ResultCard({
  title,
  value,
  success = false,
  danger = false,
}) {
  let valueClass =
    "text-gray-800";

  if (success) {
    valueClass =
      "text-green-600";
  }

  if (danger) {
    valueClass =
      "text-red-600";
  }

  return (
    <div className="border border-gray-200 rounded-xl p-4 text-center">

      <p className="text-xs text-gray-500">
        {title}
      </p>

      <p
        className={`text-xl font-semibold mt-1 ${valueClass}`}
      >
        {value}
      </p>

    </div>
  );
}

export default ImportStep;