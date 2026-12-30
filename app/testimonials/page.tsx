import PublicFormGuide from "@/components/forms/PublicFormGuide";
import interior from "@/components/site/Interior.module.css";
import { PublicPageHero } from "@/components/site/PublicChrome";
import type { Metadata } from "next";
import { getApproved } from "@/lib/testimonials";
import SubmitForm from "./SubmitForm";
import EmptyState from "./EmptyState";
import SectionDivider from "@/components/SectionDivider";

export const metadata: Metadata = {
  title: "Testimonials",
  description: "Read what the Millstadt community has to say about Millstadt Ambulance Service.",
};

export const dynamic = "force-dynamic";

function QuoteIcon() {
  return (
    <svg viewBox="0 0 32 32" className="w-7 h-7 fill-current text-[#f0b429]/30" aria-hidden>
      <path d="M10 8C6.686 8 4 10.686 4 14v10h10V14H7c0-1.654 1.346-3 3-3V8zm14 0c-3.314 0-6 2.686-6 6v10h10V14h-7c0-1.654 1.346-3 3-3V8z" />
    </svg>
  );
}

export default async function TestimonialsPage() {
  const testimonials = await getApproved().catch(() => null);

  return (
    <>
      {/* Page Header */}
      <PublicPageHero
        eyebrow="From Our Community"
        title="Testimonials"
        description="Real stories from the people we serve in Millstadt."
      />

      <SectionDivider />

      {/* Testimonials area */}
      <section className={`${interior.band} bg-[#040d1a]`}>
        <div className="wrap">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-px w-8 bg-[#f0b429]" />
            <h2 className={interior.kicker}>Community Reviews</h2>
          </div>

          {/* Defined container */}
          <div className="flex items-center justify-center">
            {testimonials === null ? (
              <p role="status" className="py-6 text-slate-200">Community reviews are temporarily unavailable.</p>
            ) : testimonials.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="w-full max-w-4xl divide-y divide-white/20">
                {testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-col gap-4 py-7"
                  >
                    <QuoteIcon />
                    <blockquote className="text-slate-200 text-lg leading-relaxed flex-1">
                      &ldquo;{t.message}&rdquo;
                    </blockquote>
                    <div className="flex items-center gap-3 pt-2 border-t border-white/5">
                      <div className="w-8 h-8 rounded-full border border-white/25 flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current text-[#ffc640]">
                          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                        </svg>
                      </div>
                      <div>
                        <div className="text-white font-bold text-sm">
                          {t.anonymous || !t.name ? "Anonymous" : t.name}
                        </div>
                        <div className="text-slate-300 text-sm">
                          {new Date(t.submittedAt).toLocaleDateString("en-US", {
                            timeZone: "America/Chicago", month: "long",
                            year: "numeric",
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <SectionDivider variant="fadeDown" />

      {/* Submit form */}
      <section className={`${interior.band} bg-[#071428] border-t border-white/5`}>
        <div className="wrap">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-[#f0b429]" />
              <span className="text-[#f0b429] text-sm font-black tracking-[0.25em] uppercase">Share Your Story</span>
            </div>
            <h2 className={interior.heading}>Write a Testimonial</h2>
            <p className="text-slate-400 text-base leading-relaxed mb-10">
              Did Millstadt EMS respond to your call? Were you at an event we attended? We&apos;d love to hear about your experience.
            </p>
            <PublicFormGuide />
            <SubmitForm />
          </div>
        </div>
      </section>

      <div className="h-4 bg-[var(--color-navy-950)]" />
    </>
  );
}
