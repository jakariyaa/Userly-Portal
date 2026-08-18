import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Eye, EyeOff, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/app/AuthLayout";
import { FloatingInput } from "@/components/app/FloatingInput";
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
      title="Sign In to The App"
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
        className="grid gap-3"
        noValidate
        onSubmit={handleSubmit((v) => {
          setFormError(null);
          mutation.mutate(v);
        })}
      >
        <div>
          <FloatingInput
            label="E-mail"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            icon={<Mail />}
            error={!!errors.email}
            aria-invalid={!!errors.email}
            {...register("email")}
          />
          <FieldError message={errors.email?.message} />
        </div>
        <div>
          <FloatingInput
            label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            error={!!errors.password}
            aria-invalid={!!errors.password}
            icon={
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="hover:text-foreground"
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            }
            {...register("password")}
          />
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
