import React, { useMemo, useState } from "react";
import {
  FaCheckCircle,
  FaExclamationCircle,
  FaCopy,
  FaArrowLeft,
  FaArrowRight,
} from "react-icons/fa";

function ValidateStep({
  uploadData,
  onBack,
  onContinue,
}) {
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  // ==========================================================
  // DATA
  // ==========================================================

  const rows = uploadData?.data?.rows || [];
  const emptyRows = uploadData?.data?.emptyRows || [];
  const duplicates = uploadData?.data?.duplicates || [];

  const summary = uploadData?.summary || {};

  // ==========================================================
  // STATS
  // ==========================================================

  const stats = useMemo(() => {
    return [
      {
        title: "Total Records",
        value: summary.totalRows || 0,
        icon: FaCheckCircle,
        color: "text-indigo-600",
        bg: "bg-indigo-50",
      },
      {
        title: "Valid Records",
        value: summary.validRows || 0,
        icon: FaCheckCircle,
        color: "text-green-600",
        bg: "bg-green-50",
      },
      {
        title: "Duplicate Records",
        value: summary.duplicateRows || 0,
        icon: FaCopy,
        color: "text-orange-600",
        bg: "bg-orange-50",
      },
      {
        title: "Empty Rows",
        value: summary.emptyRows || 0,
        icon: FaExclamationCircle,
        color: "text-red-600",
        bg: "bg-red-50",
      },
    ];
  }, [summary]);

  return (
    <div className="space-y-6">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="flex items-center justify-between">

        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Step 2: Validate Data
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            Review the doctor records found in your Excel file.
          </p>
        </div>

      </div>


      {/* ======================================================
          STATS
      ====================================================== */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">

                <div>
                  <p className="text-xs text-gray-500">
                    {stat.title}
                  </p>

                  <p className="text-2xl font-semibold text-gray-800 mt-1">
                    {stat.value}
                  </p>
                </div>

                <div
                  className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center`}
                >
                  <Icon
                    className={stat.color}
                    size={18}
                  />
                </div>

              </div>
            </div>
          );
        })}

      </div>


      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <div className="grid grid-cols-12 gap-6">

        {/* ==================================================
            TABLE
        ================================================== */}

        <div className="col-span-12 lg:col-span-8">

          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">

            <div className="p-5 border-b border-gray-100">

              <h3 className="text-base font-semibold text-gray-800">
                Doctor Records
              </h3>

              <p className="text-xs text-gray-500 mt-1">
                {rows.length} records found in uploaded file
              </p>

            </div>


            <div className="overflow-x-auto">

              <table className="w-full text-sm">

                <thead className="bg-gray-50 border-b border-gray-200">

                  <tr>

                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                      Row
                    </th>

                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                      Doctor
                    </th>

                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                      Specialty
                    </th>

                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                      Email
                    </th>

                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                      Mobile
                    </th>

                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                      City
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {rows.map((row) => {

                    const doctor = row.data;

                    const isSelected =
                      selectedDoctor?.rowNumber ===
                      row.rowNumber;

                    return (
                      <tr
                        key={row.rowNumber}
                        onClick={() =>
                          setSelectedDoctor(row)
                        }
                        className={`border-b border-gray-100 cursor-pointer transition ${
                          isSelected
                            ? "bg-indigo-50"
                            : "hover:bg-gray-50"
                        }`}
                      >

                        <td className="px-4 py-4 text-xs text-gray-500">
                          {row.rowNumber}
                        </td>

                        <td className="px-4 py-4">

                          <p className="font-medium text-gray-800">
                            {doctor.name || "-"}
                          </p>

                          <p className="text-xs text-gray-400 mt-0.5">
                            {doctor.doctorId || "-"}
                          </p>

                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {doctor.specialty || "-"}
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {doctor.email || "-"}
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {doctor.mobile || "-"}
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {doctor.city || "-"}
                        </td>

                      </tr>
                    );
                  })}

                </tbody>

              </table>

            </div>

          </div>

        </div>


        {/* ==================================================
            SELECTED DOCTOR
        ================================================== */}

        <div className="col-span-12 lg:col-span-4">

          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5">

            <h3 className="text-base font-semibold text-gray-800">
              Selected Record
            </h3>

            {!selectedDoctor ? (
              <div className="mt-6 text-center py-10">

                <p className="text-sm text-gray-400">
                  Select a doctor from the table
                </p>

              </div>
            ) : (
              <div className="mt-5 space-y-4">

                <Detail
                  label="Doctor ID"
                  value={selectedDoctor.data.doctorId}
                />

                <Detail
                  label="Name"
                  value={selectedDoctor.data.name}
                />

                <Detail
                  label="Specialty"
                  value={selectedDoctor.data.specialty}
                />

                <Detail
                  label="Qualification"
                  value={selectedDoctor.data.qualification}
                />

                <Detail
                  label="Registration No."
                  value={
                    selectedDoctor.data.registrationNo
                  }
                />

                <Detail
                  label="Email"
                  value={selectedDoctor.data.email}
                />

                <Detail
                  label="Mobile"
                  value={selectedDoctor.data.mobile}
                />

                <Detail
                  label="Clinic"
                  value={selectedDoctor.data.clinic}
                />

                <Detail
                  label="City"
                  value={selectedDoctor.data.city}
                />

                <Detail
                  label="State"
                  value={selectedDoctor.data.state}
                />

              </div>
            )}

          </div>

        </div>

      </div>


      {/* ======================================================
          ACTIONS
      ====================================================== */}

      <div className="flex items-center justify-between">

        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 bg-white text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition"
        >
          <FaArrowLeft size={12} />
          Back
        </button>


        <button
          type="button"
          onClick={onContinue}
          disabled={rows.length === 0}
          className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg transition ${
            rows.length > 0
              ? "bg-indigo-600 text-white hover:bg-indigo-700"
              : "bg-gray-200 text-gray-400 cursor-not-allowed"
          }`}
        >
          Continue
          <FaArrowRight size={13} />
        </button>

      </div>

    </div>
  );
}


// ==========================================================
// DETAIL COMPONENT
// ==========================================================

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-400">
        {label}
      </p>

      <p className="text-sm font-medium text-gray-700 mt-0.5 break-words">
        {value || "-"}
      </p>
    </div>
  );
}

export default ValidateStep;