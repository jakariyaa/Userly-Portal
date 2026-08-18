import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { setToken } from "@/lib/auth";
import { AuthCard } from "./AuthCard";
import { register } from "./authApi";
import { registerSchema, type RegisterValues } from "./schemas";
import { applyApiError } from "./useAuthForm";

export function RegisterPage() {
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: register,
    onSuccess: (data) => {
      setToken(data.token);
      toast.success(`Account created. We've sent a confirmation link to ${data.user.email}.`);
      void navigate({ to: "/" });
    },
    onError: (err) => setFormError(applyApiError(err, form.setError, ["name", "email", "password"])),
  });

  return (
    <AuthCard title="Create an account" description="You can start using the app right away; we'll email you a confirmation link.">
      <Form {...form}>
        <form
          className="grid gap-4"
          onSubmit={form.handleSubmit((v) => {
            setFormError(null);
            mutation.mutate(v);
          })}
          noValidate
        >
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input autoComplete="name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="new-password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {formError && <p className="text-destructive text-sm" role="alert">{formError}</p>}
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Creating account…" : "Register"}
          </Button>
          <p className="text-muted-foreground text-sm text-center">
            Already have an account?{" "}
            <Link to="/login" className="underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </form>
      </Form>
    </AuthCard>
  );
}
