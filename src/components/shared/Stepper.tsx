"use client";

import { Check } from "lucide-react";
import { FaCircleCheck } from "react-icons/fa6";

export interface StepItem {
  label: string;
}

interface StepperProps {
  steps: StepItem[];
  currentStep: number;
  /** When true, all steps show as completed (used on detail/edit pages) */
  allCompleted?: boolean;
}

export default function Stepper({
  steps,
  currentStep,
  allCompleted = false,
}: StepperProps) {
  return (
    <div className="flex items-center gap-3">
      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const isCompleted = allCompleted || stepNumber < currentStep;
        const isActive = !allCompleted && stepNumber === currentStep;

        return (
          <div key={step.label} className="flex items-center gap-3">
            <div
              className={`flex items-center gap-2 ${
                isCompleted || isActive ? "text-primary" : "text-caption"
              }`}
            >
              <div
                className={`flex h-6 w-6 items-center justify-center rounded-full text-sm font-medium text-white ${
                  isCompleted || isActive ? "bg-primary" : "bg-divider"
                }`}
              >
                {isCompleted ? (
                  allCompleted ? (
                    <FaCircleCheck className="size-full text-primary bg-white" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )
                ) : (
                  stepNumber
                )}
              </div>
              <span className="text-sm font-medium">{step.label}</span>
            </div>

            {index < steps.length - 1 && (
              <div className="h-px w-20 bg-divider" />
            )}
          </div>
        );
      })}
    </div>
  );
}
