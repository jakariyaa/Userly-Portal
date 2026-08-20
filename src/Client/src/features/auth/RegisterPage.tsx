import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Briefcase, Building2, Eye, EyeOff, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/app/AuthLayout";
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
      title="Create your Userly Portal account"
      aside={
        <div className="relative flex w-full flex-col justify-between overflow-hidden bg-[#e8e4dc] p-10 text-[#20211f] xl:p-16">
          <div className="absolute -right-20 top-20 size-64 rounded-full bg-[#c9d8c5]/70 blur-2xl" />
          <div className="absolute -bottom-24 -left-16 size-64 rounded-full bg-[#d8c9bb]/70 blur-2xl" />
          <div className="relative">
            <p className="max-w-sm text-4xl font-semibold leading-[1.05] tracking-tight">A calmer way to manage your users.</p>
            <p className="mt-5 max-w-sm text-sm leading-6 text-[#20211f]/60">
              Build a focused workspace for the people who keep your business moving.
            </p>
          </div>
          <div className="relative border-t border-[#20211f]/15 pt-5">
            <div className="flex items-center justify-between text-xs text-[#20211f]/55">
              <span>Why teams choose Userly</span>
            </div>
            <div className="mt-6 grid gap-4">
              {["A clear people directory", "Activity that stays visible", "Permission-aware access"].map((item) => (
                <div key={item} className="flex items-center gap-3 text-sm font-medium">
                  <span className="size-2 rounded-full bg-[#71886c]" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      }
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
        className="grid gap-5"
        noValidate
        onSubmit={handleSubmit((v) => {
          setFormError(null);
          mutation.mutate(v);
        })}
      >
        <div>
          <Label htmlFor="name">Name</Label>
          <div className="relative mt-2">
            <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="name" className="pl-9" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />
          </div>
          <FieldError message={errors.name?.message} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="title">Job title <span className="font-normal text-muted-foreground">(optional)</span></Label>
            <div className="relative mt-2">
              <Briefcase className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="title" className="pl-9" autoComplete="organization-title" aria-invalid={!!errors.title} {...register("title")} />
            </div>
            <FieldError message={errors.title?.message} />
          </div>
          <div>
            <Label htmlFor="company">Company <span className="font-normal text-muted-foreground">(optional)</span></Label>
            <div className="relative mt-2">
              <Building2 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="company" className="pl-9" autoComplete="organization" aria-invalid={!!errors.company} {...register("company")} />
            </div>
            <FieldError message={errors.company?.message} />
          </div>
        </div>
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
            <Input id="password" className="pr-10" type={showPassword ? "text" : "password"} autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
            <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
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
