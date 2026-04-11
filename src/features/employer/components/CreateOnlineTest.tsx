"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useExamStore } from "@/shared/exam";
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
import type { QuestionType } from "@/shared/exam";
import QuestionSetsStep from "./QuestionSetsStep";

const basicInfoSchema = z
  .object({
    title: z.string().min(1, "Title is required"),
    totalCandidates: z.coerce.number().min(1, "Required"),
    totalSlots: z.coerce.number().min(1, "Required"),
    totalQuestionSets: z.coerce.number().min(1, "Required"),
    questionType: z.string().min(1, "Required"),
    startTime: z.string().min(1, "Required"),
    endTime: z.string().min(1, "Required"),
    duration: z.coerce.number().min(1, "Required"),
  })
  .refine((data) => new Date(data.startTime) > new Date(), {
    message: "Start time must be in the future",
    path: ["startTime"],
  })
  .refine(
    (data) =>
      data.startTime &&
      data.endTime &&
      new Date(data.endTime) > new Date(data.startTime),
    {
      message: "End time must be after start time",
      path: ["endTime"],
    },
  );

type BasicInfoData = z.infer<typeof basicInfoSchema>;

export default function CreateOnlineTest() {
  const { addExam } = useExamStore();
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

  return (
    <AppShell headerTitle="Online Test">
      <div className="mx-auto max-w-[1440px] px-6 py-8">
        <div>
          <div className=" ">
            <div className="rounded-xl  bg-white p-6 mb-8">
              {/* Header */}
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-heading">
                  Manage Online Test
                </h2>
              </div>
              {/* Stepper */}
              <div className=" flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex items-center gap-2 ${
                      step >= 1 ? "text-primary" : "text-caption"
                    }`}
                  >
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-sm font-medium text-white ${
                        step > 1
                          ? "bg-primary"
                          : step === 1
                            ? "bg-primary"
                            : "bg-divider"
                      }`}
                    >
                      {step > 1 ? <Check className="h-3.5 w-3.5" /> : "1"}
                    </div>
                    <span className="text-sm font-medium">Basic Info</span>
                  </div>

                  <div className="h-px w-20 bg-divider" />

                  <div
                    className={`flex items-center gap-2 ${
                      step >= 2 ? "text-primary" : "text-caption"
                    }`}
                  >
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-sm font-medium text-white ${
                        step >= 2 ? "bg-primary" : "bg-divider"
                      }`}
                    >
                      {step > 2 ? <Check className="h-3.5 w-3.5" /> : "2"}
                    </div>
                    <span className="text-sm font-medium">Questions</span>
                  </div>
                </div>

                <Button
                  variant="outline"
                  onClick={() => router.push("/employer/dashboard")}
                >
                  Back to Dashboard
                </Button>
              </div>
            </div>
            <div>
              {/* Step 1: Basic Info */}
              {step === 1 && !isReview && (
                <div className="rounded-xl  bg-white p-6 ">
                  <h3 className="mb-6 text-lg font-semibold">
                    Basic Information
                  </h3>
                  <form
                    onSubmit={handleSubmit(onBasicInfoSubmit)}
                    className="space-y-5"
                  >
                    <div>
                      <Label>
                        Online Test Title <span className="text-danger">*</span>
                      </Label>
                      <Input
                        placeholder="Enter online test title"
                        className="mt-1.5 h-11"
                        {...register("title")}
                      />
                      {errors.title && (
                        <p className="mt-1 text-sm text-danger">
                          {errors.title.message}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <Label>
                          Total Candidates{" "}
                          <span className="text-danger">*</span>
                        </Label>
                        <Input
                          type="number"
                          placeholder="Enter total candidates"
                          className="mt-1.5 h-11"
                          {...register("totalCandidates")}
                        />
                        {errors.totalCandidates && (
                          <p className="mt-1 text-sm text-danger">
                            {errors.totalCandidates.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label>
                          Total Slots <span className="text-danger">*</span>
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
                          <p className="mt-1 text-sm text-danger">
                            {errors.totalSlots.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <Label>
                          Total Question Set{" "}
                          <span className="text-danger">*</span>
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
                          <p className="mt-1 text-sm text-danger">
                            {errors.totalQuestionSets.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label>
                          Question Type <span className="text-danger">*</span>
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
                          <p className="mt-1 text-sm text-danger">
                            {errors.questionType.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-5">
                      <div>
                        <Label>
                          Start Time <span className="text-danger">*</span>
                        </Label>
                        <Input
                          type="datetime-local"
                          className="mt-1.5 h-11"
                          {...register("startTime")}
                        />
                        {errors.startTime && (
                          <p className="mt-1 text-sm text-danger">
                            {errors.startTime.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label>
                          End Time <span className="text-danger">*</span>
                        </Label>
                        <Input
                          type="datetime-local"
                          className="mt-1.5 h-11"
                          {...register("endTime")}
                        />
                        {errors.endTime && (
                          <p className="mt-1 text-sm text-danger">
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

                    <div className="flex justify-between gap-4 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        className="min-w-[140px]"
                        onClick={() => router.push("/employer/dashboard")}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        className="min-w-40 bg-primary text-white hover:bg-primary-hover"
                      >
                        Save & Continue
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {/* Step 1: Review mode */}
              {step === 1 && isReview && savedData && (
                <div className="">
                  <div className="rounded-xl bg-white p-6">
                    <div className="mb-6 flex items-center justify-between pb-4">
                      <h3 className="text-lg font-semibold">
                        Basic Information
                      </h3>
                      <button
                        onClick={() => setIsReview(false)}
                        className="flex items-center gap-1.5 text-sm text-primary hover:underline"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <p className="text-sm text-body">Online Test Title</p>
                        <p className="text-base font-medium">
                          {savedData.title}
                        </p>
                      </div>
                      <div className="grid grid-cols-4 gap-4">
                        <div className="space-y-2">
                          <p className="text-sm text-body">Total Candidates</p>
                          <p className="text-base font-medium">
                            {savedData.totalCandidates.toLocaleString()}
                          </p>
                        </div>
                        <div className="space-y-2">
                          <p className="text-sm text-body">Total Slots</p>
                          <p className="text-base font-medium">
                            {savedData.totalSlots}
                          </p>
                        </div>
                        <div className="space-y-2">
                          <p className="text-sm text-body">
                            Total Question Set
                          </p>
                          <p className="text-base font-medium">
                            {savedData.totalQuestionSets}
                          </p>
                        </div>
                        <div className="space-y-2">
                          <p className="text-sm text-body">
                            Duration Per Slots (Minutes)
                          </p>
                          <p className="text-base font-medium">
                            {savedData.duration}
                          </p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm text-body">Question Type</p>
                        <p className="text-base font-medium uppercase">
                          {savedData.questionType === "radio"
                            ? "MCQ"
                            : savedData.questionType}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-8 flex justify-center gap-4 bg-white py-6 rounded-xl">
                    <Button
                      variant="outline"
                      className="min-w-[140px]"
                      onClick={() => router.push("/employer/dashboard")}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSaveAndContinue}
                      className="min-w-40 bg-primary text-white hover:bg-primary-hover"
                    >
                      Save & Continue
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Question Sets */}
          {step === 2 && examId && <QuestionSetsStep examId={examId} />}
        </div>
      </div>
    </AppShell>
  );
}
