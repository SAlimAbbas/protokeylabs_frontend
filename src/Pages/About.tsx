import React from 'react'
import { useNavigate } from 'react-router-dom'
import { AppLayout } from '@/Layouts/AppLayout'
import { SectionHeader } from '@/components/SectionHeader'
import { Button } from '@/components/Button'
import { FALLBACK_IMAGE } from '@/lib/images'

export const About: React.FC = () => {
  const navigate = useNavigate();

  return (
    <AppLayout currentPath="/about">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <h1 className="font-display text-4xl sm:text-6xl text-[#F4F2EE] uppercase tracking-wide leading-tight">
              About ProtoKeyLabs
            </h1>
            <p className="text-base text-[#A09FA8] leading-relaxed">
              ProtoKeyLabs started in Kanpur, Uttar Pradesh combining 8K UV resin printing and hand-painted acrylic finishing for anime and gaming figures.
            </p>
            <p className="text-base text-[#A09FA8] leading-relaxed">
              Every figure is sculpted with attention to anatomy, pose balance, and multi-layer lacquer coats before shipping in protective custom-cut foam.
            </p>
          </div>

          <div className="lg:col-span-5 aspect-[4/5] bg-[#121212] border border-[#262626] rounded-[10px] overflow-hidden p-4 flex items-center justify-center">
            <img
              src={FALLBACK_IMAGE}
              alt="Studio production preview"
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        <div>
          <SectionHeader
            title="Production standards"
            subtitle="Every batch follows a three-stage print, paint, and packing workflow."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-3">
              <h4 className="font-display text-2xl text-[#F4F2EE]">Hand-painted finish</h4>
              <p className="text-base text-[#A09FA8] leading-relaxed">
                Each color wash, eye detail, and matte or gloss lacquer topcoat is applied by hand rather than decals.
              </p>
            </div>

            <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-3">
              <h4 className="font-display text-2xl text-[#F4F2EE]">Small batch runs</h4>
              <p className="text-base text-[#A09FA8] leading-relaxed">
                Production runs are sized to keep curing, assembly, and surface inspection consistent across every release.
              </p>
            </div>

            <div className="bg-[#121212] border border-[#262626] rounded-[10px] p-6 space-y-3">
              <h4 className="font-display text-2xl text-[#F4F2EE]">Reinforced shipping</h4>
              <p className="text-base text-[#A09FA8] leading-relaxed">
                Statues ship in high-density foam inserts inside double-wall corrugated cartons with end-to-end tracking.
              </p>
            </div>
          </div>
        </div>

        <div className="text-center bg-[#121212] border border-[#262626] rounded-[10px] p-10 sm:p-14 space-y-5">
          <h2 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] uppercase">
            Explore the catalog
          </h2>
          <p className="text-base text-[#A09FA8] max-w-md mx-auto">
            Browse ready-to-ship editions or request a custom sculpted commission.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Button variant="primary" size="lg" onClick={() => navigate('/shop')}>
              Browse catalog
            </Button>
            <Button variant="ghost" size="lg" onClick={() => navigate('/custom-order')}>
              Custom commission
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
