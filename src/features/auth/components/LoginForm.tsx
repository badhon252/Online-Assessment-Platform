"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import { useAuthStore } from "@/features/auth/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Image from "next/image";
import Footer from "@/components/layout/Footer";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginFormProps {
  role: "employer" | "candidate";
}

export default function LoginForm({ role }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { login } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormData) => {
    const result = login(data.email, data.password);

    if (result.success) {
      toast.success("Login successful!");
      if (role === "employer") {
        router.push("/employer/dashboard");
      } else {
        router.push("/candidate/dashboard");
      }
    } else {
      toast.error(result.error || "Invalid credentials");
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-white">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6">
          <Image
            src="/logo.svg"
            alt="Logo"
            width={116}
            height={32}
            className="h-8 w-auto"
            priority
          />
          <h1 className="text-lg font-semibold text-[#2f308c]">
            Online Assessment
          </h1>
          <div className="w-[116px]" /> {/* Spacer for center alignment */}
        </div>
      </header>

      {/* Main */}
      <main className="flex flex-1 items-center justify-center bg-[#f8f8fc] px-4">
        <div className="w-full max-w-md">
          <h2 className="mb-8 text-center text-2xl font-semibold text-gray-800">
            Sign In
          </h2>

          <div className="rounded-2xl border bg-white p-8 shadow-sm">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">Email/ User ID</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email/User ID"
                  className="h-11"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className="h-11 pr-10"
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-500">
                    {errors.password.message}
                  </p>
                )}
                <div className="flex justify-end">
                  <button
                    type="button"
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    Forget Password?
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-12 w-full rounded-lg bg-[#6c3bfa] text-base font-medium text-white hover:bg-[#5a2de0]"
              >
                Sign In
              </Button>
            </form>

            <p className="mt-4 text-center text-xs text-gray-400">
              {role === "employer"
                ? "Demo: employer@test.com / any password"
                : "Demo: candidate@test.com / any password"}
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
