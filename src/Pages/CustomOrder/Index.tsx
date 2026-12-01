import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppLayout } from '@/Layouts/AppLayout'
import { Button } from '@/Components/Button'
import { Input, Textarea, Select } from '@/Components/Input'
import { SectionHeader } from '@/Components/SectionHeader'
import { useUIStore } from '@/stores/ui'
import { storefrontApi } from '@/services/api'
import { User } from '@/types'
import { Sparkles, Upload, ArrowRight, ShieldCheck, CheckCircle2, X } from 'lucide-react'

interface UploadedImageItem {
  file: File;
  previewUrl: string;
}

export const CustomOrderIndex: React.FC<{ user?: User | null }> = ({ user }) => {
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [characterName, setCharacterName] = useState('');
  const [seriesReference, setSeriesReference] = useState('');
  const [sizePreference, setSizePreference] = useState<'chibi' | 'standard' | 'large'>('standard');
  const [budgetRange, setBudgetRange] = useState('₹4,500–₹7,500');
  const [notes, setNotes] = useState('');
  const [honey, setHoney] = useState('');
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
    e.target.value = '';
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
        type: 'error',
        title: 'Required Fields Missing',
        message: 'Please fill in your name, email, and character name.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('email', email.trim());
      if (phone.trim()) formData.append('phone', phone.trim());
      formData.append('character_name', characterName.trim());
      if (seriesReference.trim()) formData.append('series_reference', seriesReference.trim());
      formData.append('size_preference', sizePreference);
      if (budgetRange) formData.append('budget_range', budgetRange);
      if (notes.trim()) formData.append('notes', notes.trim());
      if (honey) formData.append('_honey', honey);
      images.forEach((item) => {
        formData.append('reference_images[]', item.file);
      });

      const res = await storefrontApi.submitCustomOrder(formData);
      const refNumber = res?.reference_number || '';
      if (refNumber) {
        sessionStorage.setItem('last_custom_ref', refNumber);
        navigate(`/custom-order/success?ref=${encodeURIComponent(refNumber)}`);
      } else {
        navigate('/custom-order/success');
      }
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      addToast({
        type: 'error',
        title: 'Commission Request Failed',
        message: apiMsg || 'Unable to submit request. Please check your inputs and try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout user={user} currentPath="/custom-order">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Hero Banner */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 bg-[#16161C] border border-[#2A2A34] px-4 py-1.5 rounded-full">
            <Sparkles className="w-4 h-4 text-[#E8A03A]" />
            <span className="label-upper text-[#E8A03A]">LIMITED COMMISSIONS OPEN</span>
          </div>
          <h1 className="font-display text-5xl sm:text-7xl text-[#F4F2EE] uppercase tracking-wide leading-tight">
            YOUR CHARACTER, YOUR FIGURE
          </h1>
          <p className="text-sm sm:text-base text-[#8A8794] leading-relaxed">
            Have a dream anime character, favorite gaming main, or original OC? We 3D sculpt, UV resin print, and hand-paint custom one-of-a-kind collector figures.
          </p>
        </div>

        {/* 3-Step Process Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {[
            { step: '01', title: 'Request & Quote', desc: 'Send reference images and pose details. We review and send a quote within 48 hours.' },
            { step: '02', title: 'Sculpt & Approve', desc: 'We sculpt in 3D and send renders for your approval before entering print and painting.' },
            { step: '03', title: 'Paint & Ship', desc: 'Hand-painted with layered acrylics, double-cured, safely packed, and shipped worldwide.' },
          ].map((s) => (
            <div key={s.step} className="p-6 rounded-2xl bg-[#16161C] border border-[#2A2A34] flex flex-col justify-between">
              <span className="font-mono text-3xl font-bold text-[#E8A03A] mb-4">{s.step}</span>
              <div>
                <h4 className="font-semibold text-base text-[#F4F2EE] mb-1">{s.title}</h4>
                <p className="text-xs text-[#8A8794] leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* 2-Column Form & Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Form (7 cols) */}
          <div className="lg:col-span-7 bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-10 space-y-6">
            <h3 className="label-upper text-[#E8A03A]">COMMISSION INQUIRY</h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Info */}
              <div className="space-y-4">
                <h4 className="text-xs uppercase tracking-wider font-semibold text-[#F4F2EE]">
                  1. Your Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Your Name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <Input
                  label="Phone Number (Optional)"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              {/* Character Details */}
              <div className="space-y-4 pt-4 border-t border-[#2A2A34]">
                <h4 className="text-xs uppercase tracking-wider font-semibold text-[#F4F2EE]">
                  2. Character & Series
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Character Name"
                    required
                    value={characterName}
                    onChange={(e) => setCharacterName(e.target.value)}
                    placeholder="e.g. Satoru Gojo, Viper, Ellen Joe"
                  />
                  <Input
                    label="Anime / Game Franchise"
                    value={seriesReference}
                    onChange={(e) => setSeriesReference(e.target.value)}
                    placeholder="e.g. Jujutsu Kaisen, Valorant"
                  />
                </div>
              </div>

              {/* Size Selector Radio Cards */}
              <div className="space-y-3 pt-4 border-t border-[#2A2A34]">
                <h4 className="text-xs uppercase tracking-wider font-semibold text-[#F4F2EE]">
                  3. Size Preference
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'chibi', label: 'Chibi', height: '~10cm', est: '$45–$65' },
                    { id: 'standard', label: 'Standard', height: '~20cm', est: '$75–$100' },
                    { id: 'large', label: 'Large Scale', height: '~30cm', est: '$120–$160' },
                  ].map((sz) => {
                    const isSelected = sizePreference === sz.id;
                    return (
                      <div
                        key={sz.id}
                        onClick={() => setSizePreference(sz.id as any)}
                        className={`p-4 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-[#1E1E28] border-[#E8A03A] shadow-[0_0_15px_rgba(232,160,58,0.2)]'
                            : 'bg-[#12121A] border-[#2A2A34]'
                        }`}
                      >
                        <span className="font-semibold text-xs text-[#F4F2EE] block">{sz.label}</span>
                        <span className="text-[11px] text-[#8A8794] block mt-0.5">{sz.height}</span>
                        <span className="font-mono text-xs font-bold text-[#E8A03A] block mt-2">
                          {sz.est}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Budget Range */}
              <div className="space-y-2 pt-4 border-t border-[#2A2A34]">
                <Select
                  label="Estimated Budget Range"
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                >
                  <option value="₹3,500–₹4,500">₹3,500–₹4,500 (Chibi / Compact)</option>
                  <option value="₹4,500–₹7,500">₹4,500–₹7,500 (Standard Detail)</option>
                  <option value="₹7,500–₹12,000">₹7,500–₹12,000 (High Detail with Effects)</option>
                  <option value="₹12,000+">₹12,000+ (Large Diorama / Masterwork)</option>
                </Select>
              </div>

              <input
                type="text"
                name="_honey"
                value={honey}
                onChange={(e) => setHoney(e.target.value)}
                style={{ display: 'none' }}
                tabIndex={-1}
                autoComplete="off"
              />

              {/* Special Instructions */}
              <div className="space-y-2 pt-4 border-t border-[#2A2A34]">
                <Textarea
                  label="Pose, Expression, & Special Instructions"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe your desired pose, weapon stance, base style (acrylic, flame resin, rock base), or specific outfit variant..."
                />
              </div>

              {/* Dropzone for Reference Images */}
              <div className="space-y-3 pt-4 border-t border-[#2A2A34]">
                <label className="text-xs uppercase tracking-wider font-semibold text-[#8A8794] block">
                  Reference Images (Max 5 images)
                </label>
                <div className="border-2 border-dashed border-[#2A2A34] hover:border-[#E8A03A] rounded-2xl p-6 text-center cursor-pointer bg-[#12121A] transition-colors relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <Upload className="w-8 h-8 text-[#E8A03A] mx-auto mb-2" />
                  <p className="text-xs text-[#F4F2EE] font-semibold">
                    Click to browse or drag & drop reference photos
                  </p>
                  <p className="text-[10px] text-[#8A8794] mt-1">PNG, JPG, WEBP up to 5MB each</p>
                </div>

                {/* Uploaded Previews */}
                {images.length > 0 && (
                  <div className="flex flex-wrap gap-3 pt-2">
                    {images.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative w-20 h-20 rounded-xl overflow-hidden border border-[#2A2A34] group"
                      >
                        <img src={img.previewUrl} alt="Uploaded reference" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/80 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-6">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full text-base py-4"
                  isLoading={isSubmitting}
                >
                  Submit Commission Request <ArrowRight className="w-5 h-5" />
                </Button>
              </div>
            </form>
          </div>

          {/* Right Column: Sticky Advice Panel (5 cols) */}
          <div className="lg:col-span-5 bg-[#16161C] border border-[#2A2A34] rounded-2xl p-6 sm:p-8 space-y-6 sticky top-24">
            <h3 className="label-upper text-[#E8A03A]">WHAT TO EXPECT</h3>

            <div className="space-y-4 text-xs text-[#8A8794] leading-relaxed">
              <div className="p-4 rounded-xl bg-[#12121A] border border-[#2A2A34]">
                <h5 className="font-semibold text-sm text-[#F4F2EE] mb-1">⏱ 4–6 Week Turnaround</h5>
                <p>Custom figures are digitally sculpted from scratch, 3D printed, cured, primed, and hand-painted in layered coats.</p>
              </div>

              <div className="p-4 rounded-xl bg-[#12121A] border border-[#2A2A34]">
                <h5 className="font-semibold text-sm text-[#F4F2EE] mb-1">🎨 1 Round of 3D Approval</h5>
                <p>You receive 3D turntable previews of the sculpt before physical print and paint begin.</p>
              </div>

              <div className="p-4 rounded-xl bg-[#12121A] border border-[#2A2A34]">
                <h5 className="font-semibold text-sm text-[#F4F2EE] mb-1">💳 50% Milestone Deposit</h5>
                <p>50% is billed upon quote approval to start 3D modeling, and the remaining 50% only when finished and ready to ship.</p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#2A2A34]">
              <span className="text-xs uppercase tracking-wider font-semibold text-[#8A8794] block mb-2">
                Studio Standards
              </span>
              <p className="text-xs text-[#A09FA8] leading-relaxed">
                Every commission is sculpted to your pose brief, cured in 8K resin, and shipped with multi-layer foam protection.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
