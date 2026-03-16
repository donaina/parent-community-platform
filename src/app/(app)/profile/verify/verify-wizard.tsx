"use client";

import { useState, useRef } from "react";
import { submitVerification } from "@/app/actions/verification";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CameraCapture } from "@/components/camera-capture";
import {
  Shield,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Upload,
  Camera,
  CreditCard,
  FileText,
  Globe,
  User,
  MapPin,
} from "lucide-react";

const STEPS = ["Personal Info", "ID Document", "Selfie", "Review & Submit"];

const ID_TYPES = [
  { value: "passport", label: "Passport", icon: Globe },
  { value: "drivers_license", label: "Driver's License", icon: CreditCard },
  { value: "national_id", label: "National ID Card", icon: FileText },
];

export function VerifyWizard() {
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    dateOfBirth: "",
    address: "",
    idType: "",
  });

  const [idPreview, setIdPreview] = useState<string | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  const idInputRef = useRef<HTMLInputElement>(null);

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleFileChange(
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (v: string | null) => void
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setter(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  function canProceed() {
    if (step === 0) return form.fullName && form.dateOfBirth && form.address;
    if (step === 1) return form.idType && idPreview;
    if (step === 2) return selfiePreview;
    return true;
  }

  async function handleSubmit() {
    setSubmitting(true);
    const fd = new FormData();
    fd.append("fullName", form.fullName);
    fd.append("dateOfBirth", form.dateOfBirth);
    fd.append("address", form.address);
    fd.append("idType", form.idType);
    if (idPreview) fd.append("idDocUrl", idPreview);
    if (selfiePreview) fd.append("selfieUrl", selfiePreview);
    await submitVerification(fd);
  }

  return (
    <>
      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-gray-400">
          {STEPS.map((s, i) => (
            <span key={s} className={i <= step ? "text-violet-600 font-medium" : ""}>
              {s}
            </span>
          ))}
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-violet-500 to-indigo-600 rounded-full transition-all duration-500"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Step card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
        {/* Step 0: Personal info */}
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <User className="h-5 w-5 text-violet-500" />
                Personal Information
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                This must match exactly what appears on your ID document.
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fullName">Legal full name</Label>
              <Input
                id="fullName"
                placeholder="As it appears on your ID"
                value={form.fullName}
                onChange={(e) => update("fullName", e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dob">Date of birth</Label>
              <Input
                id="dob"
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => update("dateOfBirth", e.target.value)}
                max={new Date(Date.now() - 18 * 365 * 24 * 60 * 60 * 1000)
                  .toISOString()
                  .slice(0, 10)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="address">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-gray-400" />
                  Home address
                </span>
              </Label>
              <Input
                id="address"
                placeholder="Street, City, State, ZIP"
                value={form.address}
                onChange={(e) => update("address", e.target.value)}
                required
              />
            </div>
          </div>
        )}

        {/* Step 1: ID document */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-violet-500" />
                ID Document
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Choose your document type and upload a clear photo.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {ID_TYPES.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => update("idType", value)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-sm font-medium ${
                    form.idType === value
                      ? "border-violet-500 bg-violet-50 text-violet-700"
                      : "border-gray-200 text-gray-600 hover:border-gray-300"
                  }`}
                >
                  <Icon className="h-6 w-6" />
                  {label}
                </button>
              ))}
            </div>

            <div>
              <input
                ref={idInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileChange(e, setIdPreview)}
              />
              {idPreview ? (
                <div className="relative rounded-xl overflow-hidden border border-gray-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={idPreview} alt="ID preview" className="w-full h-48 object-cover" />
                  <button
                    type="button"
                    onClick={() => { setIdPreview(null); if (idInputRef.current) idInputRef.current.value = ""; }}
                    className="absolute top-2 right-2 bg-white rounded-full px-3 py-1 text-xs font-medium text-gray-600 shadow"
                  >
                    Retake
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => idInputRef.current?.click()}
                  disabled={!form.idType}
                  className="w-full border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center gap-3 text-gray-400 hover:border-violet-400 hover:text-violet-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Upload className="h-8 w-8" />
                  <div className="text-center">
                    <p className="font-medium text-sm">
                      {form.idType ? "Upload your document" : "Select an ID type first"}
                    </p>
                    <p className="text-xs mt-0.5">JPG, PNG — front side only</p>
                  </div>
                </button>
              )}
            </div>

            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-xs text-amber-700">
              📋 Make sure the photo is clear, well-lit, and all 4 corners of the document are visible.
            </div>
          </div>
        )}

        {/* Step 2: Selfie */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Camera className="h-5 w-5 text-violet-500" />
                Selfie Verification
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Take a clear selfie so we can match you to your ID.
              </p>
            </div>

            <CameraCapture
              captured={selfiePreview}
              onCapture={setSelfiePreview}
              onRetake={() => setSelfiePreview(null)}
            />

            <div className="space-y-2">
              {[
                "Look directly at the camera",
                "Make sure your face is fully visible",
                "Good lighting, no sunglasses or hats",
              ].map((tip) => (
                <div key={tip} className="flex items-center gap-2 text-xs text-gray-500">
                  <CheckCircle className="h-3.5 w-3.5 text-green-500 shrink-0" />
                  {tip}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-violet-500" />
                Review &amp; Submit
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Please review your details before submitting.
              </p>
            </div>

            <div className="space-y-3">
              {[
                { label: "Legal name", value: form.fullName },
                { label: "Date of birth", value: form.dateOfBirth },
                { label: "Address", value: form.address },
                { label: "ID type", value: ID_TYPES.find((t) => t.value === form.idType)?.label ?? "" },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm border-b border-gray-100 pb-2">
                  <span className="text-gray-500">{label}</span>
                  <span className="font-medium text-gray-900">{value}</span>
                </div>
              ))}

              <div className="flex gap-3 mt-2">
                <div className="flex-1">
                  <p className="text-xs text-gray-400 mb-1">ID Document</p>
                  {idPreview && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={idPreview} alt="ID" className="w-full h-24 object-cover rounded-lg border border-gray-200" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-400 mb-1">Selfie</p>
                  {selfiePreview && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={selfiePreview} alt="Selfie" className="w-full h-24 object-cover rounded-lg border border-gray-200" />
                  )}
                </div>
              </div>
            </div>

            <div className="bg-violet-50 border border-violet-100 rounded-xl p-4 text-sm text-violet-700">
              <p className="font-medium mb-1">What happens next?</p>
              <p className="text-xs leading-relaxed">
                Your documents will be reviewed within 24–48 hours. You&apos;ll receive a notification
                once verification is complete. During review your account remains active.
              </p>
            </div>

            <div className="text-xs text-gray-400 leading-relaxed">
              By submitting, you confirm that all information is accurate and consent to identity
              verification as part of TrustCircle&apos;s safety commitment.
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex gap-3">
        {step > 0 && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setStep((s) => s - 1)}
            className="flex-1"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back
          </Button>
        )}

        {step < STEPS.length - 1 ? (
          <Button
            type="button"
            className="flex-1 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
            disabled={!canProceed()}
            onClick={() => setStep((s) => s + 1)}
          >
            Continue
            <ArrowRight className="h-4 w-4 ml-1.5" />
          </Button>
        ) : (
          <Button
            type="button"
            className="flex-1 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
            disabled={submitting}
            onClick={handleSubmit}
          >
            {submitting ? "Submitting…" : "Submit for Verification"}
            {!submitting && <Shield className="h-4 w-4 ml-1.5" />}
          </Button>
        )}
      </div>
    </>
  );
}
