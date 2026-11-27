import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Zap, ArrowRight, CheckCircle2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { RegisterSchema, type RegisterInput } from "@prizecampaign/shared";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { api } from "@/lib/api";
import { setAccessToken } from "@/lib/api";
import { useAuthStore } from "@/store/auth.store";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { setUser } = useAuthStore();
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState("");

  const { data: universities = [] } = useQuery({
    queryKey: ["universities"],
    queryFn: () => api.get("/universities").then((r) => r.data.data),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitSuccessful },
    setError,
  } = useForm<RegisterInput>({
    resolver: zodResolver(RegisterSchema),
  });

  const onSubmit = async (values: RegisterInput) => {
    setServerError("");
    try {
      const { data } = await api.post("/auth/register", values);
      setAccessToken(data.data.accessToken);
      setUser(data.data.user, data.data.accessToken);
      navigate("/dashboard");
    } catch (err: any) {
      const res = err.response?.data;
      if (res?.details) {
        Object.entries(res.details).forEach(([field, messages]) => {
          setError(field as keyof RegisterInput, { message: (messages as string[])[0] });
        });
      } else {
        setServerError(res?.error ?? "Registration failed. Please try again.");
      }
    }
  };

  const uniOptions = universities.map((u: any) => ({ value: u.id, label: u.name }));

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-24">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 group mb-6">
            <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center group-hover:bg-accent-dark transition-colors">
              <Zap size={18} className="text-white" />
            </div>
            <span className="font-bold text-white text-lg">PrizeCampaign</span>
          </Link>
          <h1 className="text-2xl font-bold text-white mb-2">Create your account</h1>
          <p className="text-sm text-slate-400">
            Already have an account?{" "}
            <Link to="/login" className="text-accent hover:underline">Sign in</Link>
          </p>
        </div>

        <div className="bg-surface border border-surface-border rounded-2xl p-6 shadow-card-lg">
          {serverError && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-900/20 border border-red-800/40 text-sm text-red-400">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <Input
              label="Full Name"
              placeholder="Abebe Bikila"
              error={errors.fullName?.message}
              required
              {...register("fullName")}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="student@university.edu.et"
              error={errors.email?.message}
              required
              {...register("email")}
            />
            <Input
              label="Phone Number"
              type="tel"
              placeholder="+251 91 123 4567"
              error={errors.phone?.message}
              required
              {...register("phone")}
            />
            <Select
              label="University"
              options={uniOptions}
              placeholder="Select your university"
              error={errors.universityId?.message}
              required
              {...register("universityId")}
            />
            <Input
              label="Student ID"
              placeholder="UGR/12345/16"
              error={errors.studentId?.message}
              required
              {...register("studentId")}
            />
            <Input
              label="Password"
              type={showPass ? "text" : "password"}
              placeholder="At least 8 characters"
              error={errors.password?.message}
              required
              rightElement={
                <button type="button" onClick={() => setShowPass((v) => !v)} className="text-slate-500 hover:text-slate-300">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
              {...register("password")}
            />
            <Input
              label="Confirm Password"
              type={showConfirm ? "text" : "password"}
              placeholder="Repeat your password"
              error={errors.passwordConfirm?.message}
              required
              rightElement={
                <button type="button" onClick={() => setShowConfirm((v) => !v)} className="text-slate-500 hover:text-slate-300">
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
              {...register("passwordConfirm")}
            />

            <p className="text-xs text-slate-500 leading-relaxed pt-1">
              By registering, you confirm you are a currently enrolled student. Submitting your information does not automatically verify your student status — verification is a separate process.
            </p>

            <Button type="submit" fullWidth loading={isSubmitting} size="lg" className="mt-2 group">
              Create Account
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Button>
          </form>
        </div>

        {/* Verification notice */}
        <div className="mt-5 p-4 rounded-xl border border-surface-border text-xs text-slate-500 flex gap-2.5">
          <CheckCircle2 size={14} className="text-emerald-500 shrink-0 mt-0.5" />
          <p>After registration, complete the separate student identity verification step in your dashboard before participating in any campaign.</p>
        </div>
      </div>
    </div>
  );
}
