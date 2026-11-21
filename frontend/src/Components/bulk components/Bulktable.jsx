import React, { useState } from "react";
import { FaCheckCircle } from "react-icons/fa";

const doctors = [
  {
    id: 1,
    name: "Dr. Manohar Lele",
    specialty: "Gastroenterologist",
    hospital: "Gastro Care Centre",
    city: "Mumbai",
    mobile: "9876543210",
    email: "manohar@gmail.com",
  },
  {
    id: 2,
    name: "Dr. Priya Shah",
    specialty: "Endocrinologist",
    hospital: "Diabetes Care Clinic",
    city: "Pune",
    mobile: "9823456781",
    email: "priya@gmail.com",
  },
  {
    id: 3,
    name: "Dr. Amit Verma",
    specialty: "Cardiologist",
    hospital: "Heart & Health Clinic",
    city: "Nagpur",
    mobile: "9834567890",
    email: "amit@gmail.com",
  },
];

const tabs = [
  {
    label: "Valid",
    count: 142,
  },
  {
    label: "All Rows",
    count: 150,
  },
  {
    label: "Errors",
    count: 6,
  },
  {
    label: "Duplicates",
    count: 2,
  },
];

function BulkTable({ onSelect }) {
  const [activeTab, setActiveTab] = useState("Valid");

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
      {/* ==========================================
          TABS
      ========================================== */}
      <div className="px-4 pt-4">
        <div className="flex items-center gap-7 border-b border-gray-200 overflow-x-auto">
          {tabs.map((tab) => {
            const active = activeTab === tab.label;

            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => setActiveTab(tab.label)}
                className={`pb-3 text-sm whitespace-nowrap transition ${
                  active
                    ? "text-indigo-600 border-b-2 border-indigo-600 font-medium"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>
      </div>

      {/* ==========================================
          TABLE
      ========================================== */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left">
              <th className="px-4 py-4 font-semibold text-gray-600">
                Doctor Name
              </th>

              <th className="px-4 py-4 font-semibold text-gray-600">
                Specialty
              </th>

              <th className="px-4 py-4 font-semibold text-gray-600">
                Clinic / Hospital
              </th>

              <th className="px-4 py-4 font-semibold text-gray-600">
                City
              </th>

              <th className="px-4 py-4 font-semibold text-gray-600">
                Mobile
              </th>

              <th className="px-4 py-4 font-semibold text-gray-600">
                Email
              </th>
            </tr>
          </thead>

          <tbody>
            {doctors.map((doctor) => (
              <tr
                key={doctor.id}
                onClick={() => onSelect(doctor)}
                className="border-b border-gray-200 last:border-b-0 hover:bg-gray-50 cursor-pointer transition"
              >
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <FaCheckCircle
                      className="text-green-500 shrink-0"
                      size={15}
                    />

                    <span className="text-gray-800 font-medium">
                      {doctor.name}
                    </span>
                  </div>
                </td>

                <td className="px-4 py-4 whitespace-nowrap text-gray-600">
                  {doctor.specialty}
                </td>

                <td className="px-4 py-4 whitespace-nowrap text-gray-600">
                  {doctor.hospital}
                </td>

                <td className="px-4 py-4 whitespace-nowrap text-gray-600">
                  {doctor.city}
                </td>

                <td className="px-4 py-4 whitespace-nowrap text-gray-600">
                  {doctor.mobile}
                </td>

                <td className="px-4 py-4 whitespace-nowrap text-gray-600">
                  {doctor.email}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ==========================================
          FOOTER
      ========================================== */}
      <div className="px-4 py-4 text-center border-t border-gray-100">
        <button
          type="button"
          className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
        >
          View all 142 valid rows
        </button>
      </div>
    </div>
  );
}

export default BulkTable;