import React from "react";

const stats = [
  {
    title: "Total Rows",
    value: 150,
    className: "bg-purple-50 border-gray-300",
  },
  {
    title: "Valid Rows",
    value: 142,
    className: "bg-green-50 border-gray-300",
  },
  {
    title: "Rows with Errors",
    value: 6,
    className: "bg-orange-50 border-gray-300",
  },
  {
    title: "Duplicate Doctors",
    value: 2,
    className: "bg-blue-50 border-gray-300",
  },
  {
    title: "Empty Rows",
    value: 0,
    className: "bg-gray-50 border-gray-300",
  },
];

function BulkStats() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.title}
          className={`border rounded-xl p-4 ${stat.className}`}
        >
          <p className="text-sm text-gray-500">
            {stat.title}
          </p>

          <p className="text-2xl font-semibold text-gray-800 mt-1">
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  );
}

export default BulkStats;