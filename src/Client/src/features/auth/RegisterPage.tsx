import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Briefcase, Building2, Eye, EyeOff, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthLayout } from "@/components/app/AuthLayout";
import { FloatingInput } from "@/components/app/FloatingInput";
import { setToken } from "@/lib/auth";
import { register as registerApi } from "./authApi";
import { FieldError } from "./FieldError";
import { registerSchema, type RegisterValues } from "./schemas";
import { applyApiError } from "./useAuthForm";

export function RegisterPage() {
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", title: "", company: "" },
  });

  const mutation = useMutation({
    mutationFn: registerApi,
    onSuccess: (data) => {
      setToken(data.token);
      toast.success(`Account created. We've sent a confirmation link to ${data.user.email}.`);
      void navigate({ to: "/" });
    },
    onError: (err) => setFormError(applyApiError(err, setError, ["name", "email", "password", "title", "company"])),
  });

  return (
    <AuthLayout
      eyebrow="Start your journey"
      title="Sign Up to The App"
      footerLeft={
        <>
          Already have an account?{" "}
          <Link to="/login" className="text-primary underline underline-offset-2">
            Sign in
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
          <FloatingInput label="Name" autoComplete="name" icon={<User />} error={!!errors.name} aria-invalid={!!errors.name} {...register("name")} />
          <FieldError message={errors.name?.message} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <FloatingInput label="Job title (optional)" autoComplete="organization-title" icon={<Briefcase />} error={!!errors.title} {...register("title")} />
            <FieldError message={errors.title?.message} />
          </div>
          <div>
            <FloatingInput label="Company (optional)" autoComplete="organization" icon={<Building2 />} error={!!errors.company} {...register("company")} />
            <FieldError message={errors.company?.message} />
          </div>
        </div>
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
            autoComplete="new-password"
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

        {formError && (
          <p className="text-destructive text-sm" role="alert">
            {formError}
          </p>
        )}
        <Button type="submit" disabled={mutation.isPending} className="w-full">
          {mutation.isPending ? "Creating account…" : "Sign Up"}
        </Button>
        <p className="text-xs text-muted-foreground">
          You can use the app right away; we'll email you a link to confirm your address.
        </p>
      </form>
    </AuthLayout>
  );
}
