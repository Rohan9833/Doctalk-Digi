import React, { useMemo } from "react";
import {
  FaArrowLeft,
  FaArrowRight,
  FaCheckCircle,
  FaEye,
} from "react-icons/fa";

// ==========================================================
// DOCTOR FIELDS
// Ye wahi fields hain jo Mongo Doctor model mein relevant hain
// ==========================================================

const doctorFields = [
  {
    key: "doctorId",
    label: "Doctor ID",
  },
  {
    key: "name",
    label: "Doctor Name",
  },
  {
    key: "specialty",
    label: "Specialty",
  },
  {
    key: "qualification",
    label: "Qualification",
  },
  {
    key: "registrationNo",
    label: "Registration No",
  },
  {
    key: "email",
    label: "Email",
  },
  {
    key: "mobile",
    label: "Mobile",
  },
  {
    key: "address",
    label: "Address",
  },
  {
    key: "clinic",
    label: "Clinic",
  },
  {
    key: "city",
    label: "City",
  },
  {
    key: "state",
    label: "State",
  },
];

function PreviewStep({
  uploadData,
  mapping,
  onBack,
  onContinue,
}) {
  // ==========================================================
  // ORIGINAL EXCEL ROWS
  // ==========================================================

  const rows = uploadData?.data?.rows || [];

  // ==========================================================
  // CREATE FINAL MAPPED DATA
  //
  // Example:
  //
  // mapping = {
  //   name: "Doctor_Name",
  //   specialty: "Specialisation"
  // }
  //
  // Excel row:
  //
  // {
  //   Doctor_Name: "Dr. Rahul",
  //   Specialisation: "Cardiologist"
  // }
  //
  // Result:
  //
  // {
  //   name: "Dr. Rahul",
  //   specialty: "Cardiologist"
  // }
  // ==========================================================

  const previewRows = useMemo(() => {
    return rows.map((row) => {
      const excelData = row.data || {};

      const mappedDoctor = {};

      doctorFields.forEach((field) => {
        const excelColumn = mapping[field.key];

        if (excelColumn) {
          mappedDoctor[field.key] =
            excelData[excelColumn] ?? "";
        } else {
          mappedDoctor[field.key] = "";
        }
      });

      return {
        rowNumber: row.rowNumber,
        data: mappedDoctor,
      };
    });
  }, [rows, mapping]);

  // ==========================================================
  // TOTAL RECORDS
  // ==========================================================

  const totalRecords = previewRows.length;

  // ==========================================================
  // MAPPED FIELD COUNT
  // ==========================================================

  const mappedFields = doctorFields.filter(
    (field) => mapping[field.key]
  ).length;

  return (
    <div className="space-y-6">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div>
        <h2 className="text-lg font-semibold text-gray-800">
          Step 4: Preview Data
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Review how your Excel data will look after field mapping
          before importing the doctors.
        </p>
      </div>

      {/* ======================================================
          SUMMARY
      ====================================================== */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        {/* TOTAL RECORDS */}

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-xs text-gray-500">
            Records
          </p>

          <p className="text-2xl font-semibold text-gray-800 mt-1">
            {totalRecords}
          </p>
        </div>

        {/* MAPPED FIELDS */}

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-xs text-gray-500">
            Fields Mapped
          </p>

          <p className="text-2xl font-semibold text-gray-800 mt-1">
            {mappedFields} / {doctorFields.length}
          </p>
        </div>

        {/* STATUS */}

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-xs text-gray-500">
            Preview Status
          </p>

          <div className="flex items-center gap-2 mt-2">
            <FaCheckCircle
              className="text-green-500"
              size={17}
            />

            <span className="text-sm font-semibold text-green-600">
              Ready
            </span>
          </div>
        </div>
      </div>

      {/* ======================================================
          PREVIEW CARD
      ====================================================== */}

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">

        {/* ====================================================
            CARD HEADER
        ==================================================== */}

        <div className="px-6 py-5 border-b border-gray-200">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center">
              <FaEye
                className="text-indigo-600"
                size={16}
              />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-800">
                Doctor Import Preview
              </h3>

              <p className="text-xs text-gray-500 mt-1">
                This is the data that will be prepared for import.
              </p>
            </div>

          </div>

        </div>

        {/* ====================================================
            TABLE
        ==================================================== */}

        <div className="overflow-x-auto">

          {previewRows.length === 0 ? (

            // ==================================================
            // NO DATA
            // ==================================================

            <div className="p-10 text-center">

              <p className="text-sm text-gray-500">
                No doctor records available for preview.
              </p>

            </div>

          ) : (

            <table className="min-w-[1400px] w-full">

              {/* =================================================
                  TABLE HEADER
              ================================================= */}

              <thead className="bg-gray-50 border-b border-gray-200">

                <tr>

                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">
                    #
                  </th>

                  {doctorFields.map((field) => (
                    <th
                      key={field.key}
                      className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase whitespace-nowrap"
                    >
                      {field.label}
                    </th>
                  ))}

                </tr>

              </thead>

              {/* =================================================
                  TABLE BODY
              ================================================= */}

              <tbody className="divide-y divide-gray-100">

                {previewRows.map((row, index) => (

                  <tr
                    key={`${row.rowNumber}-${index}`}
                    className="hover:bg-gray-50 transition"
                  >

                    {/* ROW NUMBER */}

                    <td className="px-5 py-4 text-sm text-gray-400">
                      {index + 1}
                    </td>

                    {/* DOCTOR FIELDS */}

                    {doctorFields.map((field) => {

                      const value =
                        row.data[field.key];

                      return (
                        <td
                          key={field.key}
                          className="px-5 py-4 text-sm text-gray-700 whitespace-nowrap"
                        >
                          {value || (
                            <span className="text-gray-300">
                              —
                            </span>
                          )}
                        </td>
                      );
                    })}

                  </tr>

                ))}

              </tbody>

            </table>

          )}

        </div>

        {/* ====================================================
            TABLE FOOTER
        ==================================================== */}

        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">

          <p className="text-xs text-gray-500">
            Showing{" "}
            <span className="font-medium text-gray-700">
              {totalRecords}
            </span>{" "}
            doctor records.
          </p>

        </div>

      </div>

      {/* ======================================================
          MAPPING INFORMATION
      ====================================================== */}

      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4">

        <p className="text-sm font-medium text-indigo-800">
          Data mapping applied
        </p>

        <p className="text-xs text-indigo-700 mt-1">
          The preview above uses the Excel columns you selected
          during field mapping. No data has been imported into
          MongoDB yet.
        </p>

      </div>

      {/* ======================================================
          ACTIONS
      ====================================================== */}

      <div className="flex items-center justify-between pt-2">

        {/* BACK */}

        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 bg-white text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition"
        >
          <FaArrowLeft size={12} />
          Back
        </button>

        {/* CONTINUE */}

        <button
          type="button"
          onClick={onContinue}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
        >
          Continue
          <FaArrowRight size={12} />
        </button>

      </div>

    </div>
  );
}

export default PreviewStep;