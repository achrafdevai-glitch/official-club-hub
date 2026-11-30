import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { FileField, checkImage } from "@/components/site/FileField";
import { pageHead } from "@/lib/head";
import { updateFrontend } from "@/lib/frontend-store";
import { YEARS, registrationSchema, registrationSteps } from "@/lib/registration";

export const Route = createFileRoute("/register")({
  head: () => pageHead("Registration", "Prepare your CIA club registration and student profile."),
  component: Register,
});

function ImagePreview({ file }: { file: File | null }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!file) {
      setUrl("");
      return;
    }
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url ? (
    <img
      src={url}
      alt="Selected student card"
      className="mt-3 h-32 w-full rounded-md border border-border object-contain"
    />
  ) : null;
}

function Register() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [visible, setVisible] = useState(false);
  const [f, setF] = useState({
    first_name: "",
    last_name: "",
    date_of_birth: "",
    major: "",
    academic_year: "",
    interests: "",
    bio: "",
    email: "",
    password: "",
  });
  const [front, setFront] = useState<File | null>(null);
  const [back, setBack] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set =
    (key: keyof typeof f) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setF({ ...f, [key]: e.target.value });
      setErrors((old) => ({ ...old, [key]: "" }));
    };
  const field = (key: keyof typeof f, label: string, type = "text") => (
    <div className="space-y-2">
      <Label htmlFor={key}>{label}</Label>
      <Input
        id={key}
        type={type}
        value={f[key]}
        onChange={set(key)}
        aria-invalid={!!errors[key]}
        aria-describedby={errors[key] ? `${key}-error` : undefined}
        autoComplete={key === "email" ? "email" : key === "password" ? "new-password" : "off"}
      />
      {errors[key] && (
        <p id={`${key}-error`} className="text-sm text-destructive">
          {errors[key]}
        </p>
      )}
    </div>
  );
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = registrationSchema.safeParse(f);
    const next: Record<string, string> = {};
    const keys: readonly string[] = step === 3 ? Object.keys(f) : (registrationSteps[step] ?? []);
    if (!result.success)
      for (const issue of result.error.issues) {
        const key = String(issue.path[0]);
        if (keys.includes(key)) next[key] = issue.message;
      }
    if (step === 0 || step === 3) {
      const a = checkImage(front, "Student card (front)");
      const b = checkImage(back, "Student card (back)");
      if (a) next["front"] = a;
      if (b) next["back"] = b;
    }
    setErrors(next);
    if (Object.keys(next).length) return;
    if (step < 3) setStep(step + 1);
    else {
      const { password: _password, ...profile } = f;
      updateFrontend({ signedIn: true, profile, front, back, application: null });
      setF((old) => ({ ...old, password: "" }));
      setFront(null);
      setBack(null);
      setDone(true);
    }
  };
  if (done)
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShieldCheck className="mx-auto size-14 text-success" />
        <h1 className="mt-6 font-display text-3xl font-bold">Registration complete</h1>
        <p className="mt-3 text-muted-foreground">
          Details and attachments are available for this session only. No account was created or files uploaded.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link to="/dashboard">Open settings</Link>
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setStep(0);
              setDone(false);
            }}
          >
            Back to registration
          </Button>
        </div>
      </div>
    );
  const titles = [
    "Personal information",
    "Academic information",
    "Account details",
    "Review registration",
  ];
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 md:py-14">
      <div className="mb-8 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:flex sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase text-accent">
            CIA · Student registration
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold">Create your account</h1>
          <p className="mt-2 text-muted-foreground">
            Already registered?{" "}
            <Link to="/auth" className="font-medium text-primary">
              Log in
            </Link>
          </p>
        </div>
        <span className="rounded-md border border-border bg-muted px-3 py-1 text-xs font-semibold">
          Frontend preview
        </span>
      </div>
      <ol className="mb-8 grid grid-cols-2 gap-3 border-y border-border py-5 md:grid-cols-4">
        {titles.map((title, i) => (
          <li
            key={title}
            className={`flex items-center gap-3 text-sm ${i === step ? "font-semibold text-primary" : "text-muted-foreground"}`}
            aria-current={i === step ? "step" : undefined}
          >
            <span
              className={`flex size-8 shrink-0 items-center justify-center rounded-full ${i <= step ? "bg-primary text-primary-foreground" : "bg-muted"}`}
            >
              {i < step ? <Check className="size-4" /> : i + 1}
            </span>
            {title}
          </li>
        ))}
      </ol>
      <form onSubmit={submit} noValidate className="glass-panel mx-auto max-w-3xl rounded-lg p-4 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">{titles[step]}</h2>
          <span className="text-sm text-muted-foreground">{step + 1} / 4</span>
        </div>
        {step === 0 && (
          <div className="grid gap-5 sm:grid-cols-2">
            {field("first_name", "First name")}
            {field("last_name", "Last name")}
            {field("date_of_birth", "Date of birth", "date")}
            <div className="hidden sm:block" />
            {[
              { key: "front", label: "Student ID card — front", file: front, change: setFront },
              { key: "back", label: "Student ID card — back", file: back, change: setBack },
            ].map((card) => (
              <div key={card.key}>
                <FileField
                  id={card.key}
                  label={card.label}
                  accept="image/jpeg,image/png,image/webp"
                  file={card.file}
                  onChange={(file) => {
                    const error = checkImage(file, card.label);
                    setErrors((old) => ({ ...old, [card.key]: error ?? "" }));
                    card.change(error ? null : file);
                  }}
                  hint="JPG, PNG or WebP · max 5 MB"
                />
                {errors[card.key] && (
                  <p className="mt-2 text-sm text-destructive">{errors[card.key]}</p>
                )}
                <ImagePreview file={card.file} />
              </div>
            ))}
          </div>
        )}
        {step === 1 && (
          <div className="grid gap-5 sm:grid-cols-2">
            {field("major", "University major")}
            <div className="space-y-2">
              <Label htmlFor="academic_year">Academic year</Label>
              <select
                id="academic_year"
                value={f.academic_year}
                onChange={set("academic_year")}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Select academic year</option>
                {YEARS.map((year) => (
                  <option key={year}>{year}</option>
                ))}
              </select>
              {errors["academic_year"] && (
                <p className="text-sm text-destructive">{errors["academic_year"]}</p>
              )}
            </div>
            <div className="sm:col-span-2">
              {field("interests", "Interests / fields of interest")}
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="bio">Short biography</Label>
              <Textarea
                id="bio"
                rows={5}
                maxLength={600}
                value={f.bio}
                onChange={set("bio")}
                aria-invalid={!!errors["bio"]}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span className="text-destructive">{errors["bio"]}</span>
                <span>{f.bio.length} / 600</span>
              </div>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-5">
            {field("email", "Email", "email")}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={visible ? "text" : "password"}
                  value={f.password}
                  onChange={set("password")}
                  autoComplete="new-password"
                  className="pr-12"
                  aria-invalid={!!errors["password"]}
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="absolute right-0 top-0 size-9"
                  aria-label={visible ? "Hide password" : "Show password"}
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOff /> : <Eye />}
                </Button>
              </div>
              <p
                className={`text-sm ${errors["password"] ? "text-destructive" : "text-muted-foreground"}`}
              >
                {errors["password"] || "At least 8 characters"}
              </p>
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-6">
            <dl className="grid gap-4 sm:grid-cols-2">
              {Object.entries(f)
                .filter(([key]) => key !== "password")
                .map(([key, value]) => (
                  <div key={key} className="min-w-0 border-b border-border pb-3">
                    <dt className="text-sm capitalize text-muted-foreground">
                      {key.replaceAll("_", " ")}
                    </dt>
                    <dd className="mt-1 break-words font-medium">{value}</dd>
                  </div>
                ))}
            </dl>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Student card — front</Label>
                <ImagePreview file={front} />
              </div>
              <div>
                <Label>Student card — back</Label>
                <ImagePreview file={back} />
              </div>
            </div>
            <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
              Preview only · No account creation or document upload.
            </p>
          </div>
        )}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-6">
          <Button
            type="button"
            variant="outline"
            disabled={step === 0}
            onClick={() => {
              setStep(step - 1);
              setErrors({});
            }}
          >
            <ArrowLeft /> Back
          </Button>
          <Button type="submit">
            {step === 3 ? "Finish preview" : "Continue"}
            <ArrowRight />
          </Button>
        </div>
        <div className="mt-6 text-center">
          <Button asChild variant="link">
            <Link to="/admin-preview">
              Admin preview <ArrowRight />
            </Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
