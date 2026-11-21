import React, { useState } from "react";

import Stepper from "../Components/bulk components/stepper";
import UploadStep from "../Components/bulk components/UploadStep";
import ValidateStep from "../Components/bulk components/ValidateStep";
import MapFieldsStep from "../Components/bulk components/MapFieldsStep";
import PreviewStep from "../Components/bulk components/PreviewStep";
import ImportStep from "../Components/bulk components/ImportStep.jsx";

function BulkUpload() {
  // ======================================================
  // CURRENT STEP
  // ======================================================

  const [currentStep, setCurrentStep] = useState(1);

  // ======================================================
  // ORIGINAL EXCEL FILE
  // ======================================================

  const [file, setFile] = useState(null);

  // ======================================================
  // API 1 RESPONSE
  // ======================================================

  const [uploadData, setUploadData] = useState(null);

  // ======================================================
  // SELECTED DOCTOR
  // ======================================================

  const [selectedDoctor, setSelectedDoctor] = useState(null);

  // ======================================================
  // EXCEL → DOCTALK MAPPING
  // ======================================================

  const [mapping, setMapping] = useState({});

  // ======================================================
  // RESET EVERYTHING
  // ======================================================

  const resetBulkUpload = () => {
    setCurrentStep(1);
    setFile(null);
    setUploadData(null);
    setSelectedDoctor(null);
    setMapping({});
  };

  // ======================================================
  // STEP 3 → STEP 4
  // ======================================================

  const handleMappingContinue = (finalMapping) => {
    console.log("FINAL MAPPING FROM STEP 3:", finalMapping);

    setMapping(finalMapping);
    setCurrentStep(4);
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* ==================================================
          PAGE HEADER
      ================================================== */}

      <div>
        <h1 className="text-2xl font-semibold text-gray-800">
          Bulk Upload Doctors (Excel)
        </h1>
      </div>

      {/* ==================================================
          STEPPER
      ================================================== */}

      <Stepper currentStep={currentStep} />

      {/* ==================================================
          STEP 1
      ================================================== */}

      {currentStep === 1 && (
        <UploadStep
          file={file}
          setFile={setFile}
          setUploadData={setUploadData}
          onContinue={() => setCurrentStep(2)}
        />
      )}

      {/* ==================================================
          STEP 2
      ================================================== */}

      {currentStep === 2 && (
        <ValidateStep
          uploadData={uploadData}
          selectedDoctor={selectedDoctor}
          setSelectedDoctor={setSelectedDoctor}
          onBack={() => setCurrentStep(1)}
          onContinue={() => setCurrentStep(3)}
        />
      )}

      {/* ==================================================
          STEP 3
      ================================================== */}

      {currentStep === 3 && (
        <MapFieldsStep
          headers={uploadData?.headers || []}
          mapping={mapping}
          setMapping={setMapping}
          onBack={() => setCurrentStep(2)}
          onContinue={handleMappingContinue}
        />
      )}

      {/* ==================================================
          STEP 4
      ================================================== */}

      {currentStep === 4 && (
        <PreviewStep
          uploadData={uploadData}
          mapping={mapping}
          onBack={() => setCurrentStep(3)}
          onContinue={() => setCurrentStep(5)}
        />
      )}

      {/* ==================================================
          STEP 5
      ================================================== */}

      {currentStep === 5 && (
        <ImportStep
          uploadData={uploadData}
          mapping={mapping}
          onBack={() => setCurrentStep(4)}
          onFinish={resetBulkUpload}
        />
      )}
    </div>
  );
}

export default BulkUpload;