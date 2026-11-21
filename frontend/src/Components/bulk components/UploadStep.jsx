import React, { useState } from "react";
import axios from "axios";
import {
  FaCloudUploadAlt,
  FaFileExcel,
  FaArrowRight,
  FaSpinner,
} from "react-icons/fa";

function UploadStep({
  file,
  setFile,
  setUploadData,
  onContinue,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ==========================================================
  // FILE SELECT
  // ==========================================================

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];

    if (!selectedFile) return;

    const isExcel =
      selectedFile.name.toLowerCase().endsWith(".xlsx") ||
      selectedFile.name.toLowerCase().endsWith(".xls");

    if (!isExcel) {
      setError("Please select an Excel file (.xlsx or .xls)");
      return;
    }

    // Clear previous error
    setError("");

    // Store selected file
    setFile(selectedFile);

    // Important:
    // Agar user nayi file select karta hai,
    // purana API data clear kar do.
    setUploadData(null);
  };

  // ==========================================================
  // UPLOAD API
  // ==========================================================

  const handleContinue = async () => {
    if (!file) {
      setError("Please select an Excel file first");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // ======================================================
      // FORM DATA
      // ======================================================

      const formData = new FormData();

      formData.append("file", file);

      // ======================================================
      // API CALL
      // ======================================================

      const response = await axios.post(
        "/api/bulk/bulk-upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log(
        "Bulk Upload API Response:",
        response.data
      );

      // ======================================================
      // API SUCCESS
      // ======================================================

      if (response.data?.success) {
        // Complete API response parent me store hoga
        setUploadData(response.data);

        // Step 2 par jao
        onContinue();

        return;
      }

      // ======================================================
      // API RETURNED SUCCESS FALSE
      // ======================================================

      setError(
        response.data?.message ||
          "Failed to process Excel file"
      );
    } catch (error) {
      console.error(
        "Bulk Upload Error:",
        error
      );

      // ======================================================
      // BACKEND ERROR MESSAGE
      // ======================================================

      const backendMessage =
        error.response?.data?.message;

      setError(
        backendMessage ||
          "Unable to upload Excel file. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-12 gap-6">

      {/* ======================================================
          LEFT
      ====================================================== */}

      <div className="col-span-12 lg:col-span-8">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">

          {/* ==================================================
              HEADER
          ================================================== */}

          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-800">
              Step 1: Upload Excel
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Upload your Excel file containing doctor
              information.
            </p>
          </div>

          {/* ==================================================
              UPLOAD BOX
          ================================================== */}

          <div
            className={`border-2 border-dashed rounded-2xl min-h-[320px] flex flex-col items-center justify-center bg-gray-50 transition ${
              error
                ? "border-red-300"
                : "border-gray-300 hover:border-indigo-400"
            }`}
          >
            {!file ? (

              // =================================================
              // NO FILE
              // =================================================

              <>
                <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center">
                  <FaCloudUploadAlt
                    size={30}
                    className="text-indigo-600"
                  />
                </div>

                <h3 className="text-base font-semibold text-gray-800 mt-5">
                  Upload your Excel file
                </h3>

                <p className="text-sm text-gray-500 mt-2">
                  Drag & drop your file here or choose a file
                </p>

                <label className="mt-5 cursor-pointer">
                  <span className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition">
                    <FaFileExcel />
                    Choose Excel File
                  </span>

                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                <p className="text-xs text-gray-400 mt-4">
                  Supported formats: .xlsx, .xls
                </p>
              </>

            ) : (

              // =================================================
              // FILE SELECTED
              // =================================================

              <>
                <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
                  <FaFileExcel
                    size={30}
                    className="text-green-600"
                  />
                </div>

                <h3 className="text-base font-semibold text-gray-800 mt-5">
                  File selected
                </h3>

                <p className="text-sm text-gray-600 mt-2 max-w-md text-center break-all px-4">
                  {file.name}
                </p>

                <p className="text-xs text-gray-400 mt-1">
                  {(file.size / 1024).toFixed(2)} KB
                </p>

                {/* CHANGE FILE */}

                <label
                  className={`mt-5 cursor-pointer ${
                    loading
                      ? "pointer-events-none opacity-50"
                      : ""
                  }`}
                >
                  <span className="text-sm font-medium text-indigo-600 hover:underline">
                    Choose another file
                  </span>

                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileChange}
                    disabled={loading}
                    className="hidden"
                  />
                </label>
              </>
            )}
          </div>

          {/* ==================================================
              ERROR
          ================================================== */}

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-100">
              <p className="text-sm text-red-600">
                {error}
              </p>
            </div>
          )}

          {/* ==================================================
              CONTINUE
          ================================================== */}

          <div className="flex justify-end mt-6">

            <button
              type="button"
              onClick={handleContinue}
              disabled={!file || loading}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition ${
                file && !loading
                  ? "bg-indigo-600 text-white hover:bg-indigo-700"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >

              {loading ? (
                <>
                  <FaSpinner
                    className="animate-spin"
                    size={13}
                  />

                  Uploading...
                </>
              ) : (
                <>
                  Continue

                  <FaArrowRight size={13} />
                </>
              )}

            </button>

          </div>
        </div>
      </div>

      {/* ======================================================
          RIGHT SIDEBAR
      ====================================================== */}

      <div className="col-span-12 lg:col-span-4">

        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">

          <h3 className="text-base font-semibold text-gray-800">
            Before you upload
          </h3>

          <div className="mt-5 space-y-5">

            {/* =================================================
                1
            ================================================= */}

            <div className="flex gap-3">

              <span className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-semibold shrink-0">
                1
              </span>

              <div>

                <p className="text-sm font-medium text-gray-700">
                  Prepare your Excel file
                </p>

                <p className="text-xs text-gray-500 mt-1">
                  Keep your doctor information organized
                  in rows.
                </p>

              </div>

            </div>

            {/* =================================================
                2
            ================================================= */}

            <div className="flex gap-3">

              <span className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-semibold shrink-0">
                2
              </span>

              <div>

                <p className="text-sm font-medium text-gray-700">
                  Use any column names
                </p>

                <p className="text-xs text-gray-500 mt-1">
                  You can map your Excel columns to Doctalk
                  fields in the next step.
                </p>

              </div>

            </div>

            {/* =================================================
                3
            ================================================= */}

            <div className="flex gap-3">

              <span className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-semibold shrink-0">
                3
              </span>

              <div>

                <p className="text-sm font-medium text-gray-700">
                  Review before import
                </p>

                <p className="text-xs text-gray-500 mt-1">
                  Your file will be read and reviewed before
                  doctors are imported.
                </p>

              </div>

            </div>

          </div>

          {/* ==================================================
              SUPPORTED FILES
          ================================================== */}

          <div className="mt-6 p-4 rounded-xl bg-gray-50 border border-gray-100">

            <p className="text-xs font-medium text-gray-700">
              Supported files
            </p>

            <p className="text-xs text-gray-500 mt-1">
              Excel (.xlsx, .xls)
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default UploadStep;