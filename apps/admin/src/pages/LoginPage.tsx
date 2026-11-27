import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Shield } from "lucide-react";
import { LoginSchema, type LoginInput } from "@prizecampaign/shared";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { api, setToken } from "@/lib/api";
import { useAdminAuth } from "@/store/auth.store";

export default function LoginPage() {
  const navigate = useNavigate();
  const { setUser } = useAdminAuth();
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginInput>({ resolver: zodResolver(LoginSchema) });

  const onSubmit = async (v: LoginInput) => {
    setErr("");
    try {
      const { data } = await api.post("/auth/login", v);
      if (data.data.user.role !== "ADMIN") { setErr("Access denied. Admin account required."); return; }
      setToken(data.data.accessToken);
      setUser(data.data.user, data.data.accessToken);
      navigate("/dashboard");
    } catch (e: any) {
      setErr(e.response?.data?.error ?? "Login failed.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-navy-950">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto mb-4">
            <Shield size={22} className="text-accent" />
          </div>
          <h1 className="text-xl font-bold text-white">Admin Portal</h1>
          <p className="text-sm text-slate-500 mt-1">PrizeCampaign Administration</p>
        </div>
        <div className="bg-surface border border-surface-border rounded-2xl p-6 shadow-lg">
          {err && <div className="mb-4 p-3 rounded-xl bg-red-900/20 border border-red-800/40 text-sm text-red-400">{err}</div>}
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <Input label="Email" type="email" error={errors.email?.message} required {...register("email")} />
            <Input label="Password" type={show ? "text" : "password"} error={errors.password?.message} required {...register("password")} />
            <Button type="submit" fullWidth loading={isSubmitting}>Sign in</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
