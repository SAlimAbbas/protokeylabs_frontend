import React from 'react'
import { AppLayout } from '@/Layouts/AppLayout'
import { SectionHeader } from '@/Components/SectionHeader'
import { Button } from '@/Components/Button'
import { Brush, Sparkles, Globe, Layers, ArrowRight, ShieldCheck } from 'lucide-react'

export const About: React.FC = () => {
  return (
    <AppLayout currentPath="/about">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 space-y-24">
        {/* Story Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="label-upper text-[#E8A03A]">OUR STORY</span>
            <h1 className="font-display text-5xl sm:text-7xl text-[#F4F2EE] uppercase tracking-wide leading-tight">
              BORN FROM A PASSION FOR ANIME
            </h1>
            <p className="text-sm sm:text-base text-[#8A8794] leading-relaxed">
              ProtoKeyLabs started in Kanpur, Uttar Pradesh as a dedicated artisan project — combining 8K resin 3D printing and precision hand-painting to bring our favorite anime, manga, and tactical gaming characters to physical reality.
            </p>
            <p className="text-sm sm:text-base text-[#8A8794] leading-relaxed">
              What began as custom desk figures for friends grew into an international studio. Every figure is sculpted with extreme attention to anatomy, posture, and facial expressions, then finished with multilayered lacquer and gloss resin effects.
            </p>
          </div>

          <div className="lg:col-span-5 aspect-[4/5] bg-[#16161C] border border-[#2A2A34] rounded-3xl overflow-hidden p-4 flex items-center justify-center relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(232,160,58,0.15)_0%,transparent_70%)]" />
            <img
              src="https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80"
              alt="Artisan studio figure"
              className="w-full h-full object-contain filter drop-shadow-[0_20px_35px_rgba(0,0,0,0.9)]"
            />
          </div>
        </div>

        {/* Studio Values */}
        <div>
          <SectionHeader
            eyebrow="OUR PHILOSOPHY"
            title="CORE VALUES"
            subtitle="The uncompromising standards behind every piece shipped from our studio."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-8 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#E8A03A]/10 border border-[#E8A03A]/30 flex items-center justify-center text-[#E8A03A]">
                <Brush className="w-6 h-6" />
              </div>
              <h4 className="font-display text-2xl text-[#F4F2EE]">100% HAND-PAINTED</h4>
              <p className="text-xs text-[#8A8794] leading-relaxed">
                No mass automated stickers or decals. Every gradient wash, eye gleam, and armor highlight is painted by hand under magnifying lamps.
              </p>
            </div>

            <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-8 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#E8A03A]/10 border border-[#E8A03A]/30 flex items-center justify-center text-[#E8A03A]">
                <Sparkles className="w-6 h-6" />
              </div>
              <h4 className="font-display text-2xl text-[#F4F2EE]">LIMITED BATCH RUNS</h4>
              <p className="text-xs text-[#8A8794] leading-relaxed">
                We focus on small batch production to ensure top quality control. Once an edition sells out, it is archived to preserve collector exclusivity.
              </p>
            </div>

            <div className="bg-[#16161C] border border-[#2A2A34] rounded-2xl p-8 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#E8A03A]/10 border border-[#E8A03A]/30 flex items-center justify-center text-[#E8A03A]">
                <Globe className="w-6 h-6" />
              </div>
              <h4 className="font-display text-2xl text-[#F4F2EE]">GLOBAL PACKAGING</h4>
              <p className="text-xs text-[#8A8794] leading-relaxed">
                Figures are suspended in high-density custom foam within reinforced double-wall boxes to guarantee safe worldwide arrival.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Bottom Banner */}
        <div className="text-center bg-[#16161C] border border-[#2A2A34] rounded-3xl p-12 sm:p-16 space-y-6">
          <h2 className="font-display text-4xl sm:text-5xl text-[#F4F2EE] uppercase">
            READY TO START YOUR COLLECTION?
          </h2>
          <p className="text-sm text-[#8A8794] max-w-md mx-auto">
            Browse our current catalog or commission your favorite anime hero today.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Button variant="primary" size="lg" onClick={() => (window.location.href = '/shop')}>
              Browse All Figures <ArrowRight className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="lg" onClick={() => (window.location.href = '/custom-order')}>
              Request Custom Figure
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
