import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/Layouts/AppLayout";
import { Button } from "@/components/Button";
import { Input, Textarea } from "@/components/Input";
import { CaptchaField } from "@/components/CaptchaField";
import {
  TurnstileWidget,
  isTurnstileConfigured,
} from "@/components/TurnstileWidget";
import { useUIStore } from "@/stores/ui";
import { storefrontApi } from "@/services/api";
import { User } from "@/types";

interface UploadedImageItem {
  file: File;
  previewUrl: string;
}

export const CustomOrderIndex: React.FC<{ user?: User | null }> = ({
  user,
}) => {
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [characterName, setCharacterName] = useState("");
  const [seriesReference, setSeriesReference] = useState("");
  const [sizePreference, setSizePreference] = useState<
    "1/8" | "1/6" | "1/4" | "life_size"
  >("1/6");
  const [notes, setNotes] = useState("");
  const [honey, setHoney] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [captchaId, setCaptchaId] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [images, setImages] = useState<UploadedImageItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { addToast } = useUIStore();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const remaining = Math.max(0, 5 - images.length);
    const next = files.slice(0, remaining).map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...next]);
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    setImages((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honey) return;
    if (!name.trim() || !characterName.trim() || !email.trim()) {
      addToast({
        type: "error",
        title: "Missing fields",
        message: "Enter your name, email address, and character name.",
      });
      return;
    }

    if (isTurnstileConfigured() && !turnstileToken) {
      addToast({
        type: "error",
        title: "Security verification required",
        message:
          "Please complete the security verification challenge before submitting.",
      });
      return;
    }

    if (!captchaCode.trim() && !captchaToken) {
      addToast({
        type: "error",
        title: "Security verification required",
        message: "Please enter the alphanumeric verification code.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("email", email.trim());
      if (phone.trim()) formData.append("phone", phone.trim());
      formData.append("character_name", characterName.trim());
      if (seriesReference.trim())
        formData.append("series_reference", seriesReference.trim());
      formData.append("size_preference", sizePreference);
      if (notes.trim()) formData.append("notes", notes.trim());
      if (honey) formData.append("_honey", honey);
      formData.append("captcha_id", captchaId);
      formData.append("captcha_code", captchaCode.trim());
      if (captchaToken) formData.append("captcha_token", captchaToken);
      if (turnstileToken) formData.append("turnstile_token", turnstileToken);
      images.forEach((item) => {
        formData.append("reference_images[]", item.file);
      });

      const res = await storefrontApi.submitCustomOrder(formData);
      const refNumber = res?.reference_number || "";
      if (refNumber) {
        sessionStorage.setItem("last_custom_ref", refNumber);
        navigate(`/custom-order/success?ref=${encodeURIComponent(refNumber)}`);
      } else {
        navigate("/custom-order/success");
      }
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      setTurnstileToken("");
      setTurnstileResetKey((k) => k + 1);
      setCaptchaResetKey((k) => k + 1);
      addToast({
        type: "error",
        title: "Submission failed",
        message: apiMsg || "Unable to submit commission request.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout user={user} currentPath="/custom-order">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        <div className="max-w-3xl space-y-3">
          <h1 className="font-display text-4xl sm:text-6xl text-[#F4F2EE] uppercase tracking-wide leading-tight">
            Custom commission
          </h1>
          <p className="text-base text-[#A09FA8] leading-relaxed">
            Submit reference artwork and pose notes for a bespoke 8K UV resin
            print and hand-painted finish.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              title: "Request & quote",
              desc: "Upload references and scale preferences. Receive a studio quote within 48 hours.",
            },
            {
              step: "02",
              title: "Sculpt & approval",
              desc: "Review 3D turntable renders before resin printing begins.",
            },
            {
              step: "03",
              title: "Paint & ship",
              desc: "Hand-painted in layered acrylics and shipped worldwide with tracking.",
            },
          ].map((s) => (
            <div
              key={s.step}
              className="p-6 rounded-[10px] bg-[#121212] border border-[#262626] space-y-2"
            >
              <span className="font-mono text-2xl font-bold text-[#E8A03A]">
                {s.step}
              </span>
              <h4 className="font-semibold text-base text-[#F4F2EE]">
                {s.title}
              </h4>
              <p className="text-sm text-[#A09FA8] leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-[#121212] border border-[#262626] rounded-[10px] p-6 sm:p-8 space-y-6">
            <h2 className="text-lg font-semibold text-[#F4F2EE]">
              Commission form
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <input
                type="text"
                name="_honey"
                value={honey}
                onChange={(e) => setHoney(e.target.value)}
                style={{ display: "none" }}
                tabIndex={-1}
                autoComplete="off"
              />

              <div className="space-y-4">
                <h3 className="text-sm font-medium text-[#A09FA8]">
                  1. Contact details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Your name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <Input
                    label="Email address"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <Input
                  label="Phone number (optional)"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="space-y-4 pt-4 border-t border-[#262626]">
                <h3 className="text-sm font-medium text-[#A09FA8]">
                  2. Character details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Character name"
                    required
                    value={characterName}
                    onChange={(e) => setCharacterName(e.target.value)}
                    placeholder="Satoru Gojo, Viper..."
                  />
                  <Input
                    label="Series or franchise"
                    value={seriesReference}
                    onChange={(e) => setSeriesReference(e.target.value)}
                    placeholder="Jujutsu Kaisen, Valorant..."
                  />
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#262626]">
                <span className="text-sm font-medium text-[#A09FA8] block">
                  3. Size preference
                </span>
                <div
                  role="radiogroup"
                  aria-label="Size preference"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-3"
                >
                  {[
                    { id: "1/8", label: "1/8" },
                    { id: "1/6", label: "1/6" },
                    { id: "1/4", label: "1/4" },
                    { id: "life_size", label: "Life size" },
                  ].map((sz) => {
                    const isSelected = sizePreference === sz.id;
                    return (
                      <label
                        key={sz.id}
                        className={`p-3.5 rounded-[6px] border text-sm cursor-pointer flex items-center gap-2.5 select-none ${
                          isSelected
                            ? "bg-[#181818] border-[#E8A03A] text-[#E8A03A] font-semibold"
                            : "bg-[#0A0A0A] border-[#262626] text-[#F4F2EE] hover:border-[#A09FA8]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="size_preference"
                          value={sz.id}
                          checked={isSelected}
                          onChange={() =>
                            setSizePreference(
                              sz.id as "1/8" | "1/6" | "1/4" | "life_size",
                            )
                          }
                          className="accent-[#E8A03A] cursor-pointer"
                        />
                        <span>{sz.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[#262626]">
                <Textarea
                  label="Instructions"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe what you want..."
                />
              </div>

              <div className="space-y-3 pt-4 border-t border-[#262626]">
                <label className="text-sm font-medium text-[#A09FA8] block">
                  Reference images (max 5 images)
                </label>
                <div className="border border-dashed border-[#262626] hover:border-[#E8A03A] rounded-[10px] p-6 text-center cursor-pointer bg-[#181818] relative">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <p className="text-sm text-[#F4F2EE] font-medium">
                    Select reference photos (PNG, JPG, WEBP)
                  </p>
                </div>

                {images.length > 0 && (
                  <div className="flex flex-wrap gap-3 pt-2">
                    {images.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative w-20 h-20 rounded-[6px] overflow-hidden border border-[#262626]"
                      >
                        <img
                          src={img.previewUrl}
                          alt="Reference upload"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-[#0A0A0A] border border-[#262626] text-xs text-[#E5605A] cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <CaptchaField
                captchaId={captchaId}
                captchaCode={captchaCode}
                onCaptchaIdChange={setCaptchaId}
                onCaptchaCodeChange={setCaptchaCode}
                onCaptchaTokenChange={setCaptchaToken}
                resetKey={captchaResetKey}
                idPrefix="custom-order"
              />

              <TurnstileWidget
                onToken={setTurnstileToken}
                resetKey={turnstileResetKey}
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                isLoading={isSubmitting}
              >
                Submit commission request
              </Button>
            </form>
          </div>

          <div className="lg:col-span-5 bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-4 sticky top-24">
            <h3 className="text-lg font-semibold text-[#F4F2EE]">
              Commission schedule
            </h3>

            <div className="space-y-3 text-sm text-[#A09FA8]">
              <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626]">
                <h4 className="font-medium text-[#F4F2EE] mb-1">
                  4 to 6 week turnaround
                </h4>
                <p>
                  Sculpting, resin printing, curing, and layered hand-painting
                  from approval.
                </p>
              </div>
              <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626]">
                <h4 className="font-medium text-[#F4F2EE] mb-1">
                  3D turntable approval
                </h4>
                <p>Review renders before physical printing begins.</p>
              </div>
              <div className="p-4 rounded-[6px] bg-[#181818] border border-[#262626]">
                <h4 className="font-medium text-[#F4F2EE] mb-1">
                  50% milestone deposit
                </h4>
                <p>Half upon quote approval and half prior to shipment.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
