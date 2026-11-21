import React, { useEffect, useMemo } from "react";

import {
  FaArrowLeft,
  FaArrowRight,
  FaCheckCircle,
  FaLink,
} from "react-icons/fa";

// ==========================================================
// DOCTALK DOCTOR FIELDS
// ==========================================================

const doctorFields = [
  {
    key: "doctorName",
    label: "Doctor Name",
    required: true,
    description: "Doctor's full name",
  },
  {
    key: "specialty",
    label: "Specialty",
    required: true,
    description: "Doctor's medical specialty",
  },
  {
    key: "clinicHospital",
    label: "Clinic / Hospital",
    required: true,
    description: "Clinic or hospital name",
  },
  {
    key: "city",
    label: "City",
    required: true,
    description: "Doctor's city",
  },
  {
    key: "mobile",
    label: "Mobile",
    required: true,
    description: "Doctor's mobile number",
  },
  {
    key: "email",
    label: "Email",
    required: true,
    description: "Doctor's email address",
  },

  // ========================================================
  // OPTIONAL FIELDS
  // ========================================================

  {
    key: "doctorId",
    label: "Doctor ID",
    required: false,
    description: "Unique doctor ID",
  },
  {
    key: "qualification",
    label: "Qualification",
    required: false,
    description: "Medical qualification",
  },
  {
    key: "registrationNo",
    label: "Registration Number",
    required: false,
    description: "Medical registration number",
  },
  {
    key: "address",
    label: "Address",
    required: false,
    description: "Doctor's address",
  },
  {
    key: "state",
    label: "State",
    required: false,
    description: "Doctor's state",
  },
];

function MapFieldsStep({
  headers = [],
  mapping = {},
  setMapping,
  onBack,
  onContinue,
}) {
  // ==========================================================
  // AVAILABLE EXCEL COLUMNS
  // ==========================================================

  const excelColumns = useMemo(() => {
    return Array.isArray(headers) ? headers : [];
  }, [headers]);

  // ==========================================================
  // AUTO MAPPING
  // ==========================================================
  //
  // Agar Excel column ka naam exactly / approximately same hai
  // toh automatically mapping kar denge.
  //
  // Example:
  //
  // name      → doctorName
  // specialty → specialty
  // clinic    → clinicHospital
  //
  // ==========================================================

  useEffect(() => {
    if (!excelColumns.length) {
      return;
    }

    const normalize = (value) => {
      return String(value || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
    };

    const findColumn = (possibleNames) => {
      for (const column of excelColumns) {
        const normalizedColumn = normalize(column);

        if (
          possibleNames.some(
            (name) => normalizedColumn === normalize(name),
          )
        ) {
          return column;
        }
      }

      return "";
    };

    setMapping((previous) => {
      const updatedMapping = {
        ...previous,
      };

      // ------------------------------------------------------
      // Doctor Name
      // ------------------------------------------------------

      if (!updatedMapping.doctorName) {
        updatedMapping.doctorName =
          findColumn([
            "doctorName",
            "doctor name",
            "name",
            "fullname",
            "full name",
            "dr name",
            "doctor",
          ]) || "";
      }

      // ------------------------------------------------------
      // Specialty
      // ------------------------------------------------------

      if (!updatedMapping.specialty) {
        updatedMapping.specialty =
          findColumn([
            "specialty",
            "speciality",
            "specialisation",
            "specialization",
            "department",
          ]) || "";
      }

      // ------------------------------------------------------
      // Clinic / Hospital
      // ------------------------------------------------------

      if (!updatedMapping.clinicHospital) {
        updatedMapping.clinicHospital =
          findColumn([
            "clinicHospital",
            "clinic / hospital",
            "clinic/hospital",
            "clinic",
            "hospital",
            "hospital name",
            "clinic name",
          ]) || "";
      }

      // ------------------------------------------------------
      // City
      // ------------------------------------------------------

      if (!updatedMapping.city) {
        updatedMapping.city =
          findColumn([
            "city",
            "location",
          ]) || "";
      }

      // ------------------------------------------------------
      // Mobile
      // ------------------------------------------------------

      if (!updatedMapping.mobile) {
        updatedMapping.mobile =
          findColumn([
            "mobile",
            "mobile no",
            "mobile number",
            "phone",
            "phone no",
            "phone number",
            "contact",
            "contact number",
          ]) || "";
      }

      // ------------------------------------------------------
      // Email
      // ------------------------------------------------------

      if (!updatedMapping.email) {
        updatedMapping.email =
          findColumn([
            "email",
            "email address",
            "email id",
          ]) || "";
      }

      // ------------------------------------------------------
      // Doctor ID
      // ------------------------------------------------------

      if (!updatedMapping.doctorId) {
        updatedMapping.doctorId =
          findColumn([
            "doctorId",
            "doctor id",
            "id",
            "doctor code",
          ]) || "";
      }

      // ------------------------------------------------------
      // Qualification
      // ------------------------------------------------------

      if (!updatedMapping.qualification) {
        updatedMapping.qualification =
          findColumn([
            "qualification",
            "qualifications",
            "degree",
          ]) || "";
      }

      // ------------------------------------------------------
      // Registration Number
      // ------------------------------------------------------

      if (!updatedMapping.registrationNo) {
        updatedMapping.registrationNo =
          findColumn([
            "registrationNo",
            "registration no",
            "registration number",
            "registration",
            "reg no",
          ]) || "";
      }

      // ------------------------------------------------------
      // Address
      // ------------------------------------------------------

      if (!updatedMapping.address) {
        updatedMapping.address =
          findColumn([
            "address",
            "full address",
          ]) || "";
      }

      // ------------------------------------------------------
      // State
      // ------------------------------------------------------

      if (!updatedMapping.state) {
        updatedMapping.state =
          findColumn([
            "state",
          ]) || "";
      }

      return updatedMapping;
    });
  }, [excelColumns, setMapping]);

  // ==========================================================
  // HANDLE CHANGE
  // ==========================================================

  const handleMappingChange = (field, value) => {
    setMapping((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // ==========================================================
  // REQUIRED FIELDS CHECK
  // ==========================================================

  const requiredFieldsMapped = doctorFields
    .filter((field) => field.required)
    .every((field) => Boolean(mapping[field.key]));

  // ==========================================================
  // CONTINUE
  // ==========================================================

  const handleContinue = () => {
    if (!requiredFieldsMapped) {
      return;
    }

    // IMPORTANT:
    // Parent ko latest mapping directly bhej rahe hain.
    //
    // Isse stale state ka problem nahi hoga.

    console.log("Mapping ready for import:", mapping);

    onContinue(mapping);
  };

  // ==========================================================
  // NO HEADERS
  // ==========================================================

  if (!excelColumns.length) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Step 3: Map Fields
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            Match your Excel columns with the doctor fields required by
            Doctalk.
          </p>
        </div>

        <div className="bg-white border border-red-200 rounded-2xl p-8 text-center">
          <p className="text-sm text-red-600">
            No Excel columns were found. Please go back and upload the Excel
            file again.
          </p>

          <button
            type="button"
            onClick={onBack}
            className="mt-5 px-5 py-2.5 bg-indigo-600 text-white rounded-lg text-sm"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ======================================================
          HEADER
      ====================================================== */}

      <div>
        <h2 className="text-lg font-semibold text-gray-800">
          Step 3: Map Fields
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Match your Excel columns with the doctor fields required by Doctalk.
        </p>
      </div>

      {/* ======================================================
          MAIN CARD
      ====================================================== */}

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        {/* HEADER */}

        <div className="px-6 py-5 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center">
              <FaLink className="text-indigo-600" size={16} />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-800">
                Column Mapping
              </h3>

              <p className="text-xs text-gray-500 mt-1">
                Select which Excel column contains each doctor field.
              </p>
            </div>
          </div>
        </div>

        {/* ====================================================
            MAPPING ROWS
        ==================================================== */}

        <div className="divide-y divide-gray-100">
          {doctorFields.map((field) => (
            <div
              key={field.key}
              className="px-6 py-5 grid grid-cols-12 gap-4 items-center"
            >
              {/* DOCTALK FIELD */}

              <div className="col-span-12 md:col-span-5">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-gray-800">
                    {field.label}
                  </p>

                  {field.required && (
                    <span className="text-red-500 text-sm">*</span>
                  )}

                  {!field.required && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                      Optional
                    </span>
                  )}
                </div>

                <p className="text-xs text-gray-400 mt-1">
                  {field.description}
                </p>
              </div>

              {/* ARROW */}

              <div className="hidden md:flex md:col-span-2 justify-center">
                <span className="text-gray-300 text-lg">→</span>
              </div>

              {/* EXCEL COLUMN */}

              <div className="col-span-12 md:col-span-5">
                <select
                  value={mapping[field.key] || ""}
                  onChange={(event) =>
                    handleMappingChange(
                      field.key,
                      event.target.value,
                    )
                  }
                  className={`w-full border rounded-lg px-3 py-2.5 text-sm bg-white outline-none transition ${
                    mapping[field.key]
                      ? "border-green-300 text-gray-700"
                      : field.required
                        ? "border-red-200 text-gray-500"
                        : "border-gray-300 text-gray-500"
                  } focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500`}
                >
                  <option value="">
                    Select Excel column
                  </option>

                  {excelColumns.map((column) => (
                    <option
                      key={column}
                      value={column}
                    >
                      {column}
                    </option>
                  ))}
                </select>

                {mapping[field.key] && (
                  <p className="text-xs text-green-600 mt-1">
                    ✓ Mapped to: {mapping[field.key]}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* ====================================================
            STATUS
        ==================================================== */}

        <div className="px-6 py-5 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2">
            <FaCheckCircle
              className={
                requiredFieldsMapped
                  ? "text-green-500"
                  : "text-gray-400"
              }
              size={15}
            />

            <p className="text-sm text-gray-600">
              {requiredFieldsMapped
                ? "All required fields are mapped."
                : "Please map all required fields."}
            </p>
          </div>
        </div>
      </div>

      {/* ======================================================
          INFO
      ====================================================== */}

      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4">
        <p className="text-sm font-medium text-indigo-800">
          Why is mapping required?
        </p>

        <p className="text-xs text-indigo-700 mt-1">
          Excel files can use different column names. Mapping tells Doctalk
          exactly which column contains each doctor detail.
        </p>
      </div>

      {/* ======================================================
          ACTIONS
      ====================================================== */}

      <div className="flex items-center justify-between pt-2">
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
          onClick={handleContinue}
          disabled={!requiredFieldsMapped}
          className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg transition ${
            requiredFieldsMapped
              ? "bg-indigo-600 text-white hover:bg-indigo-700"
              : "bg-gray-200 text-gray-400 cursor-not-allowed"
          }`}
        >
          Continue
          <FaArrowRight size={12} />
        </button>
      </div>
    </div>
  );
}

export default MapFieldsStep;