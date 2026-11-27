import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Zap, ArrowRight } from "lucide-react";
import { LoginSchema, type LoginInput } from "@prizecampaign/shared";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { api, setAccessToken } from "@/lib/api";
import { useAuthStore } from "@/store/auth.store";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuthStore();
  const [showPass, setShowPass] = useState(false);
  const [serverError, setServerError] = useState("");

  const from = (location.state as any)?.from ?? "/dashboard";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(LoginSchema) });

  const onSubmit = async (values: LoginInput) => {
    setServerError("");
    try {
      const { data } = await api.post("/auth/login", values);
      setAccessToken(data.data.accessToken);
      setUser(data.data.user, data.data.accessToken);
      navigate(from, { replace: true });
    } catch (err: any) {
      setServerError(err.response?.data?.error ?? "Login failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-24">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 group mb-6">
            <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center group-hover:bg-accent-dark transition-colors">
              <Zap size={18} className="text-white" />
            </div>
            <span className="font-bold text-white text-lg">PrizeCampaign</span>
          </Link>
          <h1 className="text-2xl font-bold text-white mb-2">Sign in</h1>
          <p className="text-sm text-slate-400">
            Don't have an account?{" "}
            <Link to="/register" className="text-accent hover:underline">Register</Link>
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
              label="Email Address"
              type="email"
              placeholder="student@university.edu.et"
              error={errors.email?.message}
              required
              autoComplete="email"
              {...register("email")}
            />
            <Input
              label="Password"
              type={showPass ? "text" : "password"}
              placeholder="Your password"
              error={errors.password?.message}
              required
              autoComplete="current-password"
              rightElement={
                <button type="button" onClick={() => setShowPass((v) => !v)} className="text-slate-500 hover:text-slate-300">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
              {...register("password")}
            />
            <Button type="submit" fullWidth loading={isSubmitting} size="lg" className="mt-1 group">
              Sign in
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
