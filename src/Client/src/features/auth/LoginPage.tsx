import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Eye, EyeOff, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/app/AuthLayout";
import { setToken } from "@/lib/auth";
import { getUniqIdValue } from "@/lib/utils";
import { login } from "./authApi";
import { FieldError } from "./FieldError";
import { loginSchema, type LoginValues } from "./schemas";
import { applyApiError } from "./useAuthForm";

export function LoginPage() {
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberId] = useState(getUniqIdValue);
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: false },
  });
  const remember = watch("remember");

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data, values) => {
      setToken(data.token, !!values.remember);
      toast.success(`Welcome back, ${data.user.name}.`);
      void navigate({ to: "/" });
    },
    onError: (err) => setFormError(applyApiError(err, setError, ["email", "password"])),
  });

  return (
    <AuthLayout
      eyebrow="Start your journey"
      title="Sign in to Userly Portal"
      aside={
        <div className="relative flex w-full flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground xl:p-16">
          <div className="absolute -right-24 -top-24 size-72 rounded-full border border-primary-foreground/15" />
          <div className="absolute -bottom-32 -left-28 size-80 rounded-full border border-primary-foreground/10" />
          <div className="relative">
            <p className="max-w-sm text-4xl font-semibold leading-[1.05] tracking-tight">Your work, in one clear view.</p>
            <p className="mt-5 max-w-sm text-sm leading-6 text-primary-foreground/65">
              Keep your people, activity, and account details organized without adding noise to your day.
            </p>
          </div>
          <div className="relative border-t border-primary-foreground/15 pt-5">
            <div className="flex items-center justify-between text-xs text-primary-foreground/60">
              <span>Workspace overview</span>
            </div>
            <div className="mt-6 flex items-end gap-2">
              {[34, 48, 42, 62, 56, 76, 68, 88].map((height, index) => (
                <span key={index} className="flex-1 rounded-t-sm bg-primary-foreground/70" style={{ height: `${height}px` }} />
              ))}
            </div>
            <div className="mt-5 flex items-center gap-2 text-sm">
              <span className="text-primary-foreground/80">Everything is up to date</span>
            </div>
          </div>
        </div>
      }
      footerLeft={
        <>
          Don't have an account?{" "}
          <Link to="/register" className="text-primary underline underline-offset-2">
            Sign up
          </Link>
        </>
      }
    >
      <form
        className="grid gap-5"
        noValidate
        onSubmit={handleSubmit((v) => {
          setFormError(null);
          mutation.mutate(v);
        })}
      >
        <div>
          <Label htmlFor="email">Email</Label>
          <div className="relative mt-2">
            <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="email" className="pl-9" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} {...register("email")} />
          </div>
          <FieldError message={errors.email?.message} />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <div className="relative mt-2">
            <Input id="password" className="pr-10" type={showPassword ? "text" : "password"} autoComplete="current-password" aria-invalid={!!errors.password} {...register("password")} />
            <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <FieldError message={errors.password?.message} />
        </div>

        <div className="flex items-center gap-2 py-1">
          <Checkbox id={rememberId} checked={!!remember} onCheckedChange={(v) => setValue("remember", !!v)} />
          <Label htmlFor={rememberId} className="font-normal">
            Remember me
          </Label>
        </div>

        {formError && (
          <p className="text-destructive text-sm" role="alert">
            {formError}
          </p>
        )}
        <Button type="submit" disabled={mutation.isPending} className="w-full">
          {mutation.isPending ? "Signing in…" : "Sign In"}
        </Button>
      </form>
    </AuthLayout>
  );
}
