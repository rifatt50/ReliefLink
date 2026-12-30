import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { getSessionContext } from "@/lib/auth/session";
import { hasPublicSupabaseEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

interface LoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await getSessionContext();
  if (session) {
    redirect(session.role === "admin" ? "/admin" : "/dashboard");
  }

  const params = await searchParams;
  const nextPath =
    params.next && params.next.startsWith("/") && !params.next.startsWith("//")
      ? params.next
      : "/dashboard";

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col justify-center py-0 sm:py-6">
      <LoginForm
        nextPath={nextPath}
        supabaseConfigured={hasPublicSupabaseEnv()}
      />
    </div>
  );
}
