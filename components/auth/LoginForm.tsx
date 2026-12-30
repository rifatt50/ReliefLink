"use client";

import { useActionState, useState } from "react";
import NextLink from "next/link";
import {
  Alert,
  Avatar,
  Button,
  Chip,
  FieldError,
  Form,
  Input,
  Label,
  Spinner,
  TextField,
} from "@heroui/react";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  HeartHandshake,
  Lock,
  LogIn,
  ShieldCheck,
} from "lucide-react";
import { signInAction, type AuthActionState } from "@/actions/auth";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { DEMO_ACCOUNTS, type DemoUserSeed } from "@/lib/demo-seed";
import { getUserAvatarUrl } from "@/lib/domain/avatars";
import { getInitials } from "@/lib/domain/format";

interface LoginFormProps {
  nextPath: string;
  supabaseConfigured: boolean;
}

const initialState: AuthActionState = { error: null };

function getRoleChipColor(
  role: DemoUserSeed["role"],
): "accent" | "success" | "warning" {
  if (role === "admin") return "accent";
  if (role === "coordinator") return "success";
  return "warning";
}

export function LoginForm({ nextPath, supabaseConfigured }: LoginFormProps) {
  const { t } = useLanguage();
  const [state, formAction, isPending] = useActionState(
    signInAction,
    initialState,
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const selectedAccount = DEMO_ACCOUNTS.find(
    (account) => account.email === email,
  );

  return (
    <div className="grid overflow-hidden rounded-2xl border border-border bg-surface shadow-sm sm:rounded-3xl lg:grid-cols-12">
      {/* Left Column: Primary Sign-In Form */}
      <div className="flex flex-col justify-between gap-4 bg-surface-secondary/60 p-4 sm:gap-8 sm:p-8 lg:col-span-7 lg:p-10">
        <div className="flex flex-col gap-4 sm:gap-6">
          {/* Brand Lockup */}
          <div className="hidden items-center gap-3 sm:flex">
            <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground shadow-xs">
              <HeartHandshake aria-hidden="true" className="size-5" />
            </span>
            <div className="flex flex-col leading-tight">
              <span className="font-display text-base font-bold leading-none text-foreground">
                {t.common.brandName}
              </span>
              <span
                className="mt-1 font-bengali text-xs text-muted"
                lang="bn"
              >
                {t.common.brandTagline}
              </span>
            </div>
          </div>

          {/* Heading */}
          <div>
            <h1 className="font-display text-xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {t.login.title}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-muted sm:mt-1.5 sm:text-sm">
              {t.login.subtitle}
            </p>
          </div>

          {!supabaseConfigured ? (
            <Alert status="warning" className="rounded-2xl">
              <Alert.Indicator />
              <Alert.Content>
                <Alert.Title>{t.login.supabaseMissingTitle}</Alert.Title>
                <Alert.Description>
                  Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                  <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
                  <code>.env.local</code>, run migrations, and run{" "}
                  <code>npm run seed:users</code>.
                </Alert.Description>
              </Alert.Content>
            </Alert>
          ) : null}

          {state.error ? (
            <Alert status="danger" className="rounded-2xl">
              <Alert.Indicator />
              <Alert.Content>
                <Alert.Title>{t.login.signInFailedTitle}</Alert.Title>
                <Alert.Description>{state.error}</Alert.Description>
              </Alert.Content>
            </Alert>
          ) : null}

          <Form action={formAction} className="flex flex-col gap-3 sm:gap-4">
            <input type="hidden" name="next" value={nextPath} />

            <TextField
              fullWidth
              isRequired
              name="email"
              type="email"
              value={email}
              onChange={setEmail}
              variant="primary"
            >
              <Label>{t.login.emailLabel}</Label>
              <Input
                placeholder={t.login.emailPlaceholder}
                autoComplete="email"
              />
              <FieldError />
            </TextField>

            <TextField
              fullWidth
              isRequired
              name="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={setPassword}
              variant="primary"
            >
              <div className="flex items-center justify-between gap-2">
                <Label>{t.login.passwordLabel}</Label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  aria-label={
                    showPassword
                      ? t.login.hidePasswordAria
                      : t.login.showPasswordAria
                  }
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="size-3.5" />
                  ) : (
                    <Eye aria-hidden="true" className="size-3.5" />
                  )}
                  <span>
                    {showPassword ? t.login.hidePassword : t.login.showPassword}
                  </span>
                </button>
              </div>
              <Input
                placeholder={t.login.passwordPlaceholder}
                autoComplete="current-password"
              />
              <FieldError />
            </TextField>

            <div className="pt-1">
              <Button
                fullWidth
                size="lg"
                isDisabled={!supabaseConfigured}
                isPending={isPending}
                type="submit"
                variant="primary"
              >
                {({ isPending: pending }) => (
                  <>
                    {pending ? (
                      <Spinner color="current" size="sm" />
                    ) : (
                      <LogIn aria-hidden="true" className="size-4" />
                    )}
                    {pending ? t.login.submittingBtn : t.login.submitBtn}
                  </>
                )}
              </Button>
            </div>
          </Form>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-separator/80 pt-3 text-xs text-muted sm:pt-5">
          <span>{t.login.needSetupNotes}</span>
          <NextLink
            href="/docs"
            className="inline-flex items-center gap-1 font-semibold text-accent transition-colors hover:text-foreground"
          >
            <span>{t.login.platformGuideLink}</span>
            <ArrowRight aria-hidden="true" className="size-3" />
          </NextLink>
        </div>
      </div>

      {/* Right Column: Quick-Access Role Selector */}
      <div className="flex flex-col justify-between gap-3 border-t border-separator bg-surface p-4 sm:gap-6 sm:p-8 lg:col-span-5 lg:border-s lg:border-t-0">
        <div className="flex flex-col gap-3 sm:gap-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
              <ShieldCheck aria-hidden="true" className="size-3.5" />
              {t.login.quickAccessEyebrow}
            </span>
            <h2 className="mt-1 font-display text-sm font-bold tracking-tight text-foreground sm:text-lg">
              {t.login.quickAccessTitle}
            </h2>
            <p className="mt-0.5 hidden text-xs text-muted sm:block">
              {t.login.quickAccessHint}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-col sm:gap-2.5">
            {DEMO_ACCOUNTS.map((account) => {
              const isSelected = email === account.email;
              const roleColor = getRoleChipColor(account.role);
              const roleLabel =
                t.common.roles[account.role] ?? account.role;

              return (
                <button
                  key={account.key}
                  type="button"
                  onClick={() => {
                    setEmail(account.email);
                    setPassword(account.password);
                  }}
                  aria-pressed={isSelected}
                  className={`w-full rounded-xl border p-2.5 text-start transition-all sm:rounded-2xl sm:p-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    isSelected
                      ? "border-accent bg-accent/[0.04] ring-1 ring-accent/25"
                      : "border-border bg-surface hover:border-accent/40 hover:bg-surface-secondary/50"
                  }`}
                >
                  <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2.5">
                    <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                      <Avatar
                        className="size-7 shrink-0 sm:size-8"
                        color={roleColor}
                        size="sm"
                      >
                        <Avatar.Image
                          alt={account.fullName}
                          src={getUserAvatarUrl(account.email, account.role)}
                        />
                        <Avatar.Fallback>
                          {getInitials(account.fullName)}
                        </Avatar.Fallback>
                      </Avatar>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-xs font-semibold text-foreground">
                          {account.fullName}
                        </span>
                        <span className="hidden truncate text-[11px] text-muted sm:block">
                          {account.orgLabel}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-1.5 sm:shrink-0">
                      <Chip
                        className="shrink-0"
                        color={roleColor}
                        size="sm"
                        variant="soft"
                      >
                        <Chip.Label>{roleLabel}</Chip.Label>
                      </Chip>
                      {isSelected ? (
                        <Check
                          aria-hidden="true"
                          className="size-3.5 shrink-0 text-accent sm:hidden"
                        />
                      ) : null}
                    </div>
                  </div>

                  <div className="hidden sm:mt-2.5 sm:flex sm:items-center sm:justify-between sm:gap-2 sm:border-t sm:border-separator/70 sm:pt-2 sm:text-[11px]">
                    <span className="truncate font-mono text-muted">
                      {account.email}
                    </span>
                    {isSelected ? (
                      <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-accent">
                        <Check aria-hidden="true" className="size-3" />
                        {t.login.selectedBadge}
                      </span>
                    ) : (
                      <span className="shrink-0 font-medium text-muted">
                        {t.login.useAccountBtn}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="hidden flex-col gap-2 border-t border-separator pt-4 text-xs text-muted sm:flex">
          {selectedAccount ? (
            <span>
              {t.login.loadedPasswordLabel}{" "}
              <code className="rounded bg-surface-secondary px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                {selectedAccount.password}
              </code>
            </span>
          ) : (
            <span>{t.login.clickCardHint}</span>
          )}
          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
            <Lock
              aria-hidden="true"
              className="size-3 shrink-0 text-accent"
            />
            {t.login.rlsSecurityNote}
          </span>
        </div>
      </div>
    </div>
  );
}
