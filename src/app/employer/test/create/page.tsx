"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useExamStore } from "@/store/exam.store";
import { useAuthStore } from "@/store/auth.store";
import AppShell from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Check, Pencil } from "lucide-react";
import { toast } from "sonner";
import type { QuestionType } from "@/types/exam";
import QuestionSetsStep from "@/features/employer/components/QuestionSetsStep";

const basicInfoSchema = z.object({
  title: z.string().min(1, "Title is required"),
  totalCandidates: z.coerce.number().min(1, "Required"),
  totalSlots: z.coerce.number().min(1, "Required"),
  totalQuestionSets: z.coerce.number().min(1, "Required"),
  questionType: z.string().min(1, "Required"),
  startTime: z.string().min(1, "Required"),
  endTime: z.string().min(1, "Required"),
  duration: z.coerce.number().min(1, "Required"),
});

type BasicInfoData = z.infer<typeof basicInfoSchema>;

export default function CreateOnlineTestPage() {
  const { addExam } = useExamStore();
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [examId, setExamId] = useState<string | null>(null);
  const [isReview, setIsReview] = useState(false);
  const [savedData, setSavedData] = useState<BasicInfoData | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<BasicInfoData>({
    resolver: zodResolver(basicInfoSchema),
  });

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "employer") {
      router.replace("/employer/login");
    }
  }, [isAuthenticated, user, router]);

  const onBasicInfoSubmit = (data: BasicInfoData) => {
    setSavedData(data);
    setIsReview(true);
  };

  const handleSaveAndContinue = () => {
    if (!savedData) return;

    const id = addExam({
      title: savedData.title,
      totalCandidates: savedData.totalCandidates,
      totalSlots: savedData.totalSlots,
      totalQuestionSets: savedData.totalQuestionSets,
      questionType: savedData.questionType as QuestionType,
      startTime: savedData.startTime,
      endTime: savedData.endTime,
      duration: savedData.duration,
      negativeMarking: -0.25,
    });

    setExamId(id);
    setStep(2);
    toast.success("Basic info saved!");
  };

  if (!isAuthenticated || user?.role !== "employer") return null;

  return (
    <AppShell headerTitle="Online Test">
      <div className="mx-auto max-w-[1440px] px-6 py-8">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800">
              Manage Online Test
            </h2>
          </div>

          {/* Stepper */}
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`flex items-center gap-2 ${
                  step >= 1 ? "text-[#6c3bfa]" : "text-gray-400"
                }`}
              >
                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium text-white ${
                    step > 1
                      ? "bg-[#6c3bfa]"
                      : step === 1
                        ? "bg-[#6c3bfa]"
                        : "bg-gray-300"
                  }`}
                >
                  {step > 1 ? <Check className="h-3.5 w-3.5" /> : "1"}
                </div>
                <span className="text-sm font-medium">Basic Info</span>
              </div>

              <div className="h-px w-20 bg-gray-300" />

              <div
                className={`flex items-center gap-2 ${
                  step >= 2 ? "text-[#6c3bfa]" : "text-gray-400"
                }`}
              >
                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium text-white ${
                    step >= 2 ? "bg-[#6c3bfa]" : "bg-gray-300"
                  }`}
                >
                  {step > 2 ? <Check className="h-3.5 w-3.5" /> : "2"}
                </div>
                <span className="text-sm font-medium">Questions Sets</span>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={() => router.push("/employer/dashboard")}
            >
              Back to Dashboard
            </Button>
          </div>

          {/* Step 1: Basic Info */}
          {step === 1 && !isReview && (
            <div>
              <h3 className="mb-6 text-lg font-semibold">Basic Information</h3>
              <form
                onSubmit={handleSubmit(onBasicInfoSubmit)}
                className="space-y-5"
              >
                <div>
                  <Label>
                    Online Test Title <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    placeholder="Enter online test title"
                    className="mt-1.5 h-11"
                    {...register("title")}
                  />
                  {errors.title && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <Label>
                      Total Candidates <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="number"
                      placeholder="Enter total candidates"
                      className="mt-1.5 h-11"
                      {...register("totalCandidates")}
                    />
                    {errors.totalCandidates && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.totalCandidates.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label>
                      Total Slots <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      onValueChange={(val) =>
                        setValue("totalSlots", Number(val))
                      }
                    >
                      <SelectTrigger className="mt-1.5 h-11 w-full">
                        <SelectValue placeholder="Select total slots" />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <SelectItem key={n} value={String(n)}>
                            {n}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.totalSlots && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.totalSlots.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <Label>
                      Total Question Set <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      onValueChange={(val) =>
                        setValue("totalQuestionSets", Number(val))
                      }
                    >
                      <SelectTrigger className="mt-1.5 h-11 w-full">
                        <SelectValue placeholder="Select total question set" />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <SelectItem key={n} value={String(n)}>
                            {n}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.totalQuestionSets && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.totalQuestionSets.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label>
                      Question Type <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      onValueChange={(val) => setValue("questionType", val)}
                    >
                      <SelectTrigger className="mt-1.5 h-11 w-full">
                        <SelectValue placeholder="Select question type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="radio">MCQ</SelectItem>
                        <SelectItem value="checkbox">Checkbox</SelectItem>
                        <SelectItem value="text">Text</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.questionType && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.questionType.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-5">
                  <div>
                    <Label>
                      Start Time <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="datetime-local"
                      className="mt-1.5 h-11"
                      {...register("startTime")}
                    />
                    {errors.startTime && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.startTime.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label>
                      End Time <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="datetime-local"
                      className="mt-1.5 h-11"
                      {...register("endTime")}
                    />
                    {errors.endTime && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.endTime.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label>Duration</Label>
                    <Input
                      type="number"
                      placeholder="Duration Time"
                      className="mt-1.5 h-11"
                      {...register("duration")}
                    />
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/employer/dashboard")}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-[#6c3bfa] text-white hover:bg-[#5a2de0]"
                  >
                    Save & Continue
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Step 1: Review mode */}
          {step === 1 && isReview && savedData && (
            <div>
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-semibold">Basic Information</h3>
                <button
                  onClick={() => setIsReview(false)}
                  className="flex items-center gap-1.5 text-sm text-[#6c3bfa] hover:underline"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs text-gray-500">Online Test Title</p>
                  <p className="text-sm font-medium">{savedData.title}</p>
                </div>
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Total Candidates</p>
                    <p className="text-sm font-medium">
                      {savedData.totalCandidates.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Total Slots</p>
                    <p className="text-sm font-medium">
                      {savedData.totalSlots}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Total Question Set</p>
                    <p className="text-sm font-medium">
                      {savedData.totalQuestionSets}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">
                      Duration Per Slots (Minutes)
                    </p>
                    <p className="text-sm font-medium">{savedData.duration}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Question Type</p>
                  <p className="text-sm font-medium uppercase">
                    {savedData.questionType === "radio"
                      ? "MCQ"
                      : savedData.questionType}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => router.push("/employer/dashboard")}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveAndContinue}
                  className="bg-[#6c3bfa] text-white hover:bg-[#5a2de0]"
                >
                  Save & Continue
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Question Sets */}
          {step === 2 && examId && <QuestionSetsStep examId={examId} />}
        </div>
      </div>
    </AppShell>
  );
}
