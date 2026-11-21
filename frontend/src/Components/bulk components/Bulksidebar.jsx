import React from "react";
import { FaUserDoctor } from "react-icons/fa6";
import { FaCheckCircle, FaInfoCircle } from "react-icons/fa";

function BulkSidebar({ doctor }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm">
      {!doctor ? (
        /* ========================================
           NO SELECTION
        ======================================== */
        <div className="p-6 min-h-[260px] flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
            <FaUserDoctor
              className="text-gray-400"
              size={20}
            />
          </div>

          <h3 className="text-sm font-semibold text-gray-700 mt-4">
            No row selected
          </h3>

          <p className="text-xs text-gray-400 mt-2 max-w-[220px]">
            Click a doctor row from the table to view its details here.
          </p>
        </div>
      ) : (
        /* ========================================
           SELECTED DOCTOR
        ======================================== */
        <div>
          {/* HEADER */}
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center">
                <FaUserDoctor
                  className="text-indigo-600"
                  size={18}
                />
              </div>

              <div>
                <p className="text-xs text-gray-400">
                  Selected Doctor
                </p>

                <h3 className="text-base font-semibold text-gray-800">
                  {doctor.name}
                </h3>
              </div>
            </div>
          </div>

          {/* DETAILS */}
          <div className="p-6 space-y-5">
            <Detail
              label="Specialty"
              value={doctor.specialty}
            />

            <Detail
              label="Clinic / Hospital"
              value={doctor.hospital}
            />

            <Detail
              label="City"
              value={doctor.city}
            />

            <Detail
              label="Mobile"
              value={doctor.mobile}
            />

            <Detail
              label="Email"
              value={doctor.email}
            />
          </div>

          {/* VALIDATION STATUS */}
          <div className="px-6 pb-6">
            <div className="rounded-xl bg-green-50 border border-green-100 p-4">
              <div className="flex items-center gap-2">
                <FaCheckCircle
                  className="text-green-600"
                  size={15}
                />

                <p className="text-sm font-medium text-green-700">
                  Validation passed
                </p>
              </div>

              <p className="text-xs text-green-600 mt-2">
                This doctor record is ready for the next step.
              </p>
            </div>
          </div>

          {/* INFO */}
          <div className="px-6 pb-6">
            <div className="flex gap-2 text-xs text-gray-400">
              <FaInfoCircle className="mt-0.5 shrink-0" />

              <p>
                Review the information carefully before continuing.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-400">
        {label}
      </p>

      <p className="text-sm text-gray-700 font-medium mt-1 break-words">
        {value}
      </p>
    </div>
  );
}

export default BulkSidebar;