import React from "react";

const steps = [
  {
    number: 1,
    title: "Upload Excel",
    subtitle: "Upload your file",
  },
  {
    number: 2,
    title: "Validate Data",
    subtitle: "Review & validate",
  },
  {
    number: 3,
    title: "Map Fields",
    subtitle: "Map columns",
  },
  {
    number: 4,
    title: "Preview & Confirm",
    subtitle: "Review & confirm",
  },
  {
    number: 5,
    title: "Import",
    subtitle: "Import doctors",
  },
];

function Stepper({ currentStep }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-5 py-4">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isActive = currentStep === step.number;
          const isCompleted = currentStep > step.number;

          return (
            <React.Fragment key={step.number}>
              {/* STEP */}
              <div className="flex items-center gap-3">
                {/* NUMBER */}
                <div
                  className={`
                    w-8 h-8 rounded-full flex items-center justify-center
                    text-sm font-medium shrink-0 transition-all
                    ${
                      isActive
                        ? "bg-indigo-600 text-white"
                        : isCompleted
                        ? "bg-indigo-100 text-indigo-600"
                        : "bg-gray-100 text-gray-500"
                    }
                  `}
                >
                  {step.number}
                </div>

                {/* TEXT */}
                <div>
                  <p
                    className={`
                      text-sm font-medium
                      ${
                        isActive
                          ? "text-gray-900"
                          : isCompleted
                          ? "text-gray-700"
                          : "text-gray-500"
                      }
                    `}
                  >
                    {step.title}
                  </p>

                  <p className="text-xs text-gray-400">
                    {step.subtitle}
                  </p>
                </div>
              </div>

              {/* CONNECTOR */}
              {index < steps.length - 1 && (
                <div
                  className={`
                    h-px flex-1 mx-5 transition-all
                    ${
                      currentStep > step.number
                        ? "bg-indigo-300"
                        : "bg-gray-200"
                    }
                  `}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

export default Stepper;