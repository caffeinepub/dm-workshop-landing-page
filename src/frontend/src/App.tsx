import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle,
  Copy,
  ExternalLink,
  Lock,
  LogOut,
  MapPin,
  Save,
  Star,
  Target,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import {
  useGetApplications,
  useGetWebhookUrl,
  useSetWebhookUrl,
  useSubmitApplication,
} from "./hooks/useQueries";

const queryClient = new QueryClient();

function isAdminMode() {
  return new URLSearchParams(window.location.search).get("admin") === "true";
}

function ApplicationForm({
  formRef,
}: { formRef: React.RefObject<HTMLDivElement | null> }) {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [whatsappOption, setWhatsappOption] = useState<"same" | "different">(
    "same",
  );
  const [status, setStatus] = useState("");
  const [answer, setAnswer] = useState("");
  const { mutateAsync: submit, isPending } = useSubmitApplication();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.trim().length < 20) {
      toast.error("Please write at least 20 characters in your answer.");
      return;
    }
    try {
      const effectiveWhatsapp = whatsappOption === "same" ? phone : whatsapp;
      const result = await submit({
        name,
        phone,
        whatsapp: effectiveWhatsapp,
        status,
        answer,
      });
      if (result) {
        setSubmitted(true);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } catch {
      toast.error("Failed to submit. Please try again.");
    }
  };

  return (
    <div ref={formRef} id="apply-form" className="bg-navy-section py-20 px-4">
      <div className="max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          {submitted ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-navy-card border border-amber rounded-2xl p-10 text-center glow-amber"
              data-ocid="form.success_state"
            >
              <div className="w-20 h-20 rounded-full bg-amber/20 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-amber" />
              </div>
              <h3 className="text-3xl font-display font-bold text-foreground mb-4">
                Application Received! 🎉
              </h3>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Your application is received.{" "}
                <span className="text-amber font-semibold">
                  If selected, you'll get WhatsApp confirmation
                </span>{" "}
                on your number.
              </p>
              <p className="text-sm text-muted-foreground mt-4">
                Sirf serious candidates ko select kiya jaayega. Good luck! 🚀
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="text-center mb-10">
                <span className="inline-block bg-amber/10 border border-amber text-amber text-sm font-semibold px-4 py-2 rounded-full mb-4">
                  Limited Seats Available
                </span>
                <h2 className="text-4xl font-display font-bold text-foreground">
                  Apply for Workshop
                </h2>
                <p className="text-muted-foreground mt-3">
                  Seriously interested? Fill this out carefully.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="bg-navy-card border border-border rounded-2xl p-8 space-y-6"
              >
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-foreground font-medium">
                    Full Name *
                  </Label>
                  <Input
                    id="name"
                    data-ocid="form.input"
                    placeholder="Apna poora naam likho"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="bg-muted border-input text-foreground placeholder:text-muted-foreground focus:border-primary"
                  />
                </div>

                {/* Phone + WhatsApp Option grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="phone"
                      className="text-foreground font-medium"
                    >
                      Phone Number *
                    </Label>
                    <Input
                      id="phone"
                      data-ocid="phone.input"
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="bg-muted border-input text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-foreground font-medium">
                      WhatsApp Number *
                    </Label>
                    <Select
                      value={whatsappOption}
                      onValueChange={(v) =>
                        setWhatsappOption(v as "same" | "different")
                      }
                    >
                      <SelectTrigger
                        data-ocid="whatsapp.select"
                        className="bg-muted border-input text-foreground"
                      >
                        <SelectValue placeholder="WhatsApp number?" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        <SelectItem value="same">
                          Same as Phone Number
                        </SelectItem>
                        <SelectItem value="different">
                          Different Number
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Conditional WhatsApp input */}
                <AnimatePresence>
                  {whatsappOption === "different" && (
                    <motion.div
                      key="whatsapp-input"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-2">
                        <Label
                          htmlFor="whatsapp"
                          className="text-foreground font-medium"
                        >
                          Enter WhatsApp Number *
                        </Label>
                        <Input
                          id="whatsapp"
                          data-ocid="whatsapp.input"
                          type="tel"
                          placeholder="+91 99999 00000"
                          value={whatsapp}
                          onChange={(e) => setWhatsapp(e.target.value)}
                          required
                          className="bg-muted border-input text-foreground placeholder:text-muted-foreground"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-2">
                  <Label className="text-foreground font-medium">
                    Current Status *
                  </Label>
                  <Select onValueChange={setStatus} required>
                    <SelectTrigger
                      data-ocid="status.select"
                      className="bg-muted border-input text-foreground"
                    >
                      <SelectValue placeholder="Abhi kya kar rahe ho?" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="Student">Student</SelectItem>
                      <SelectItem value="Job">Job</SelectItem>
                      <SelectItem value="Business">Business</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="answer"
                    className="text-foreground font-medium"
                  >
                    Why do you want to learn digital marketing? *
                    <span className="text-muted-foreground text-xs ml-2">
                      (min. 20 characters)
                    </span>
                  </Label>
                  <Textarea
                    id="answer"
                    data-ocid="answer.textarea"
                    placeholder="Honestly likho — yahi decide karega ki aap select hoge ya nahi..."
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    rows={4}
                    required
                    className="bg-muted border-input text-foreground placeholder:text-muted-foreground resize-none"
                  />
                  <p className="text-xs text-muted-foreground text-right">
                    {answer.length} / 20 min chars
                  </p>
                </div>

                <Button
                  type="submit"
                  data-ocid="form.submit_button"
                  disabled={isPending || !status}
                  className="w-full bg-amber text-accent-foreground hover:bg-amber-dark font-bold text-lg py-6 rounded-xl glow-amber transition-all duration-200 hover:scale-[1.02]"
                >
                  {isPending ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full animate-spin" />
                      Submitting...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Apply for Workshop
                      <ArrowRight className="w-5 h-5" />
                    </span>
                  )}
                </Button>

                <p className="text-center text-sm text-muted-foreground italic">
                  👉 Only selected participants will get WhatsApp confirmation.
                </p>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function AdminPanel() {
  const { identity, login, clear, isLoggingIn, isInitializing } =
    useInternetIdentity();
  const isLoggedIn = !!identity && !identity.getPrincipal().isAnonymous();

  const { data: applications, isLoading } = useGetApplications();
  const { data: webhookUrl } = useGetWebhookUrl();
  const { mutateAsync: saveWebhook, isPending: savingWebhook } =
    useSetWebhookUrl();
  const [webhookInput, setWebhookInput] = useState(webhookUrl || "");
  const [showScript, setShowScript] = useState(false);

  const appsScript = `function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    data.name,
    data.phone,
    data.whatsapp,
    data.status,
    data.answer,
    new Date(data.timestamp)
  ]);
  return ContentService.createTextOutput("OK");
}`;

  const handleSaveWebhook = async () => {
    try {
      await saveWebhook(webhookInput);
      toast.success("Webhook URL saved!");
    } catch {
      toast.error("Failed to save webhook URL.");
    }
  };

  const copyScript = () => {
    navigator.clipboard.writeText(appsScript);
    toast.success("Script copied to clipboard!");
  };

  // Show loading while initializing
  if (isInitializing) {
    return (
      <div className="bg-background min-h-screen flex items-center justify-center">
        <div
          className="flex flex-col items-center gap-4"
          data-ocid="admin.loading_state"
        >
          <span className="w-10 h-10 border-4 border-amber/30 border-t-amber rounded-full animate-spin" />
          <p className="text-muted-foreground">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  // Show login gate if not authenticated
  if (!isLoggedIn) {
    return (
      <div className="bg-background min-h-screen flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="bg-navy-card border border-border rounded-2xl p-10 max-w-sm w-full text-center shadow-2xl"
          data-ocid="admin.panel"
        >
          <div className="w-20 h-20 rounded-full bg-amber/10 border-2 border-amber/40 flex items-center justify-center mx-auto mb-6 glow-amber">
            <Lock className="w-9 h-9 text-amber" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">
            Admin Access
          </h1>
          <p className="text-muted-foreground mb-8">
            Login with Internet Identity to continue
          </p>
          <Button
            onClick={login}
            disabled={isLoggingIn}
            data-ocid="admin.primary_button"
            className="w-full bg-amber text-accent-foreground hover:bg-amber-dark font-bold text-base py-5 rounded-xl glow-amber transition-all duration-200 hover:scale-[1.02] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoggingIn ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full animate-spin" />
                Logging in...
              </span>
            ) : (
              "Login with Internet Identity"
            )}
          </Button>
        </motion.div>
      </div>
    );
  }

  // Authenticated admin panel
  return (
    <div className="bg-background min-h-screen py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
            <Target className="w-5 h-5 text-royal" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              Admin Panel
            </h1>
            <p className="text-muted-foreground text-sm">
              Workshop applications & settings
            </p>
          </div>
          <Badge className="ml-auto bg-amber/20 text-amber border-amber">
            {applications?.length ?? 0} Applications
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            onClick={clear}
            data-ocid="admin.secondary_button"
            className="text-muted-foreground hover:text-foreground hover:bg-muted flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>

        {/* Webhook Setup Card */}
        <div
          className="bg-navy-card border border-border rounded-2xl p-6 space-y-4"
          data-ocid="admin.card"
        >
          <div className="flex items-center gap-2 mb-2">
            <ExternalLink className="w-5 h-5 text-amber" />
            <h2 className="text-xl font-display font-bold text-foreground">
              Google Sheets Webhook Setup
            </h2>
          </div>

          <div className="space-y-6">
            {/* Steps */}
            {[
              {
                step: 1,
                title: "Create Google Sheet",
                desc: "Open Google Sheets and create a new spreadsheet. Add these columns in Row 1:",
                detail: "Name | Phone | WhatsApp | Status | Answer | Timestamp",
              },
              {
                step: 2,
                title: "Open Apps Script",
                desc: "In your Google Sheet, go to:",
                detail: "Extensions → Apps Script",
              },
              {
                step: 3,
                title: "Paste the Script",
                desc: "Delete any existing code and paste the script below:",
                detail: null,
              },
              {
                step: 4,
                title: "Deploy as Web App",
                desc: 'Click Deploy → New Deployment → Web App. Set "Who has access" to Anyone. Copy the deployment URL.',
                detail: null,
              },
              {
                step: 5,
                title: "Paste URL Below & Save",
                desc: "Paste the deployment URL in the field below and click Save.",
                detail: null,
              },
            ].map(({ step, title, desc, detail }) => (
              <div key={step} className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-amber/20 border border-amber text-amber text-sm font-bold flex items-center justify-center">
                  {step}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-foreground">{title}</p>
                  <p className="text-muted-foreground text-sm mt-1">{desc}</p>
                  {detail && (
                    <code className="mt-2 block text-sm bg-background border border-border px-3 py-2 rounded-lg text-amber font-mono">
                      {detail}
                    </code>
                  )}
                  {step === 3 && (
                    <div className="mt-2">
                      <button
                        type="button"
                        onClick={() => setShowScript(!showScript)}
                        className="text-royal text-sm underline"
                        data-ocid="admin.toggle"
                      >
                        {showScript ? "Hide script" : "Show script"}
                      </button>
                      {showScript && (
                        <div className="relative mt-2">
                          <pre className="text-xs bg-background border border-border rounded-lg p-4 overflow-x-auto text-foreground font-mono">
                            {appsScript}
                          </pre>
                          <button
                            type="button"
                            onClick={copyScript}
                            className="absolute top-2 right-2 p-1.5 rounded bg-muted hover:bg-accent/20 text-muted-foreground"
                            data-ocid="admin.button"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3 mt-4">
            <Input
              data-ocid="webhook.input"
              placeholder="https://script.google.com/macros/s/.../exec"
              value={webhookInput}
              onChange={(e) => setWebhookInput(e.target.value)}
              className="bg-muted border-input text-foreground placeholder:text-muted-foreground font-mono text-sm"
            />
            <Button
              onClick={handleSaveWebhook}
              disabled={savingWebhook}
              data-ocid="webhook.save_button"
              className="bg-amber text-accent-foreground hover:bg-amber-dark shrink-0"
            >
              {savingWebhook ? (
                <span className="w-4 h-4 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span className="ml-2">Save</span>
            </Button>
          </div>
        </div>

        {/* Applications Table */}
        <div className="bg-navy-card border border-border rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="text-lg font-display font-bold text-foreground">
              All Applications
            </h2>
          </div>
          {isLoading ? (
            <div
              className="p-8 text-center text-muted-foreground"
              data-ocid="applications.loading_state"
            >
              Loading applications...
            </div>
          ) : !applications?.length ? (
            <div
              className="p-8 text-center text-muted-foreground"
              data-ocid="applications.empty_state"
            >
              No applications yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table data-ocid="applications.table">
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">#</TableHead>
                    <TableHead className="text-muted-foreground">
                      Name
                    </TableHead>
                    <TableHead className="text-muted-foreground">
                      Phone
                    </TableHead>
                    <TableHead className="text-muted-foreground">
                      WhatsApp
                    </TableHead>
                    <TableHead className="text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="text-muted-foreground">
                      Answer
                    </TableHead>
                    <TableHead className="text-muted-foreground">
                      Date
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {applications.map((app, i) => (
                    <TableRow
                      key={app.name + app.phone}
                      className="border-border hover:bg-muted/30"
                      data-ocid={`applications.item.${i + 1}`}
                    >
                      <TableCell className="text-muted-foreground">
                        {i + 1}
                      </TableCell>
                      <TableCell className="text-foreground font-medium">
                        {app.name}
                      </TableCell>
                      <TableCell className="text-foreground">
                        {app.phone}
                      </TableCell>
                      <TableCell className="text-foreground">
                        {app.whatsapp}
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-primary/20 text-royal border-primary/30">
                          {app.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground max-w-xs truncate">
                        {app.answer}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {new Date(
                          Number(app.timestamp) / 1_000_000,
                        ).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function LandingPage() {
  const formRef = useRef<HTMLDivElement>(null);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fadeUp = {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 },
  };

  return (
    <div className="min-h-screen bg-background font-body">
      {/* Sticky Top Bar */}
      <div className="sticky top-0 z-50 bg-amber text-accent-foreground py-2 px-4 text-center font-display font-bold text-sm sm:text-base animate-pulse-slow">
        🔥 Sirf 30 Seats Hain This Saturday — Bhar Gayi Toh Entry Band!
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-deep py-20 sm:py-28 px-4">
        {/* Background glow effect */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, oklch(0.38 0.18 264 / 0.12) 0%, transparent 70%)",
          }}
        />

        <div className="relative max-w-4xl mx-auto text-center">
          <motion.div {...fadeUp}>
            <span className="inline-flex items-center gap-2 bg-amber/10 border border-amber/40 text-amber text-sm font-semibold px-4 py-2 rounded-full mb-6">
              <MapPin className="w-4 h-4" />
              DSS 103, Sector 13, Hisar (Haryana) &nbsp;|&nbsp;
              <Calendar className="w-4 h-4" />
              Every Saturday
            </span>
          </motion.div>

          <motion.h1
            className="text-5xl sm:text-6xl lg:text-7xl font-display font-extrabold text-foreground leading-tight mb-6"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            Free Workshop…{" "}
            <span className="text-amber">But Not For Everyone</span>
          </motion.h1>

          <motion.p
            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            Agar tum{" "}
            <span className="text-foreground font-semibold">
              seriously digital marketing seekhna
            </span>{" "}
            aur earning shuru karna chahte ho — toh yeh padhte raho.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.35 }}
          >
            <Button
              onClick={scrollToForm}
              data-ocid="hero.primary_button"
              className="bg-amber text-accent-foreground hover:bg-amber-dark font-display font-bold text-xl px-10 py-7 rounded-xl glow-amber transition-all duration-200 hover:scale-105 group"
            >
              Apply for Workshop
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </motion.div>

          <motion.div
            className="mt-6 flex items-center justify-center gap-2 text-muted-foreground text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Users className="w-4 h-4" />
            Only 30 seats · Selection-based · 100% Free
          </motion.div>
        </div>
      </section>

      {/* Pain Section */}
      <section className="bg-navy-section py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div className="text-center mb-12" {...fadeUp}>
            <h2 className="text-4xl sm:text-5xl font-display font-bold text-foreground">
              Kya yeh tumhara <span className="text-amber">scene hai?</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: "😩",
                text: "Videos dekh-dekh ke thak gaye, earning zero hai",
              },
              {
                icon: "🤯",
                text: "Pata nahi kahan se start karein — bas confused ho",
              },
              {
                icon: "😤",
                text: "Sab try kiya, koi result nahi aaya",
              },
            ].map((item, i) => (
              <motion.div
                key={item.icon}
                className="bg-navy-card border border-border rounded-2xl p-6 text-center hover:border-primary/50 transition-colors"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                data-ocid={`pain.item.${i + 1}`}
              >
                <span className="text-4xl mb-4 block">{item.icon}</span>
                <p className="text-foreground font-medium text-lg leading-snug">
                  {item.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Shift Section */}
      <section className="bg-navy-deep py-20 px-4 relative overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, oklch(0.50 0.20 264 / 0.08) 0%, transparent 70%)",
          }}
        />
        <motion.div
          className="max-w-3xl mx-auto text-center relative"
          {...fadeUp}
        >
          <p className="text-2xl sm:text-3xl text-muted-foreground font-medium mb-4">
            Tumhe aur information nahi chahiye.
          </p>
          <h2 className="text-5xl sm:text-6xl font-display font-extrabold text-foreground">
            Tumhe chahiye ek{" "}
            <span className="text-amber">clear direction.</span>
          </h2>
        </motion.div>
      </section>

      {/* What You'll Discover */}
      <section className="bg-navy-section py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div className="text-center mb-12" {...fadeUp}>
            <h2 className="text-4xl sm:text-5xl font-display font-bold text-foreground">
              Workshop Mein Kya <span className="text-amber">Milega?</span>
            </h2>
            <p className="text-muted-foreground mt-3 text-lg">
              No fluff. Pure clarity.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              {
                icon: TrendingUp,
                title: "Beginners actually start earning online kaise?",
                desc: "Real strategies, no shortcuts, no BS.",
              },
              {
                icon: Target,
                title: "Konsi skills matter karti hain",
                desc: "Aur kya ignore karein — time waste na ho.",
              },
              {
                icon: Zap,
                title: "AI tools jo kaam 10x fast kar dein",
                desc: "Practical demo with tools you can use tomorrow.",
              },
              {
                icon: Star,
                title: "Real path: Zero → Earning",
                desc: "Job, freelance, ya business — teeno paths clear honge.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                className="bg-navy-card border border-border rounded-2xl p-6 flex gap-4 hover:border-amber/50 hover:glow-amber transition-all duration-300"
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                data-ocid={`discover.item.${i + 1}`}
              >
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-amber/10 border border-amber/30 flex items-center justify-center">
                  <item.icon className="w-6 h-6 text-amber" />
                </div>
                <div>
                  <h3 className="text-foreground font-display font-bold text-lg">
                    {item.title}
                  </h3>
                  <p className="text-muted-foreground text-sm mt-1">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Exclusivity Filter */}
      <section className="bg-navy-deep py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <motion.div
            className="border-2 border-amber/60 rounded-2xl p-8 sm:p-10 glow-amber"
            {...fadeUp}
          >
            <div className="flex items-center gap-3 mb-6">
              <AlertTriangle className="w-7 h-7 text-amber flex-shrink-0" />
              <h2 className="text-3xl font-display font-bold text-foreground">
                Yeh Workshop NOT for Everyone
              </h2>
            </div>

            <p className="text-muted-foreground mb-6 text-lg">
              Honestly, yeh workshop{" "}
              <span className="text-amber font-semibold">
                in logon ke liye nahi hai:
              </span>
            </p>

            <ul className="space-y-3 mb-8">
              {[
                "❌ Timepass learners — jo sirf 'dekh lete hain'",
                "❌ Quick tricks dhundne waale — shortcuts chahiye jinhein",
                "❌ Jo action nahi lenge after the workshop",
              ].map((item) => (
                <li key={item} className="text-muted-foreground text-lg">
                  {item}
                </li>
              ))}
            </ul>

            <div className="border-t border-border pt-6">
              <p className="text-2xl font-display font-bold text-foreground text-center">
                Agar tum <span className="text-amber">serious ho</span> — toh
                aage padho. 👇
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* What Makes This Different */}
      <section className="bg-navy-section py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div className="text-center mb-12" {...fadeUp}>
            <h2 className="text-4xl sm:text-5xl font-display font-bold text-foreground">
              Yeh Workshop{" "}
              <span className="text-amber">Different Kyun Hai?</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: "⚡",
                title: "Practical Insights",
                desc: "Theory nahi — real-world tactics jo actually kaam karti hain.",
              },
              {
                icon: "🏆",
                title: "Real-World Experience",
                desc: "100+ businesses ke saath kaam karne ka experience share hoga.",
              },
              {
                icon: "🚫",
                title: "No Theory Nonsense",
                desc: "Books se nahi — trenches se seekha hua content milega.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                className="bg-navy-card border border-border rounded-2xl p-6 text-center hover:border-primary/50 transition-colors"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                data-ocid={`diff.item.${i + 1}`}
              >
                <span className="text-4xl mb-4 block">{item.icon}</span>
                <h3 className="text-foreground font-display font-bold text-xl mb-2">
                  {item.title}
                </h3>
                <p className="text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mentor Section */}
      <section className="bg-navy-deep py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            className="flex flex-col md:flex-row gap-10 items-center"
            {...fadeUp}
          >
            <div className="flex-shrink-0">
              <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-amber glow-amber">
                <img
                  src="/assets/uploads/Untitled-design-3--1.png"
                  alt="Abhishek Gupta"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div>
              <span className="inline-block bg-amber/10 border border-amber/40 text-amber text-xs font-semibold px-3 py-1 rounded-full mb-3">
                Your Mentor
              </span>
              <h2 className="text-4xl font-display font-bold text-foreground mb-2">
                Abhishek Gupta
              </h2>
              <p className="text-amber font-semibold text-lg mb-4">
                5+ Years Experience &nbsp;·&nbsp; 100+ Businesses Helped
              </p>
              <p className="text-muted-foreground text-lg leading-relaxed">
                I've worked in the trenches of digital marketing — not just
                taught it. Har strategy jo main share karunga, wo field-tested
                hai.{" "}
                <span className="text-foreground font-semibold">
                  Jo main share karunga, wo real hai.
                </span>
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Urgency Section */}
      <section className="bg-amber py-16 px-4">
        <motion.div className="max-w-3xl mx-auto text-center" {...fadeUp}>
          <h2 className="text-4xl sm:text-5xl font-display font-extrabold text-accent-foreground mb-4">
            Sirf 30 Seats Hain — Live Session Hai
          </h2>
          <p className="text-accent-foreground/80 text-xl mb-6">
            Ek baar bhar jaaye, toh entry nahi milegi.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <div className="bg-accent-foreground/10 border border-accent-foreground/20 rounded-xl px-6 py-4 text-center">
              <p className="font-bold text-accent-foreground text-lg">
                📍 Venue
              </p>
              <p className="text-accent-foreground/80">
                DSS 103, Sector 13, Hisar (Haryana)
              </p>
            </div>
            <div className="bg-accent-foreground/10 border border-accent-foreground/20 rounded-xl px-6 py-4 text-center">
              <p className="font-bold text-accent-foreground text-lg">📅 Day</p>
              <p className="text-accent-foreground/80">Every Saturday</p>
            </div>
            <div className="bg-accent-foreground/10 border border-accent-foreground/20 rounded-xl px-6 py-4 text-center">
              <p className="font-bold text-accent-foreground text-lg">
                🎟️ Seats
              </p>
              <p className="text-accent-foreground/80">Only 30 (Limited)</p>
            </div>
          </div>
          <Button
            onClick={() =>
              document
                .getElementById("apply-form")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            data-ocid="urgency.primary_button"
            className="bg-accent-foreground text-amber hover:bg-accent-foreground/90 font-display font-bold text-xl px-10 py-7 rounded-xl transition-all duration-200 hover:scale-105"
          >
            Apply for Workshop Now
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </motion.div>
      </section>

      {/* Application Form */}
      <ApplicationForm formRef={formRef} />

      {/* Footer */}
      <footer className="bg-navy-deep border-t border-border py-8 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()}. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-royal hover:text-amber transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  const isAdmin = isAdminMode();

  return (
    <QueryClientProvider client={queryClient}>
      <Toaster richColors position="top-right" />
      {isAdmin ? <AdminPanel /> : <LandingPage />}
    </QueryClientProvider>
  );
}
