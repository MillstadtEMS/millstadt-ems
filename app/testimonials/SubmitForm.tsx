"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitTestimonial } from "./actions";
import { Section, SectionHeader, Label, Input, Textarea } from "@/components/forms/VillaStyle";
import PublicFormSecurityCheck from "@/components/PublicFormSecurityCheck";

export default function SubmitForm() {
  const [state, action, pending] = useActionState(submitTestimonial, null);
  const [anonymous, setAnonymous] = useState(false);
  // React resets uncontrolled form fields when an action resolves, even on a
  // returned validation or storage error. Keep the draft in this component.
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const chars = message.length;
  const submitting = useRef(false);
  const [, setSecurityCheckToken] = useState("");
  const [securityCheckResetKey, setSecurityCheckResetKey] = useState(0);

  useEffect(() => {
    if (state && "error" in state) {
      submitting.current = false;
      setSecurityCheckResetKey((value) => value + 1);
    }
  }, [state]);

  if (state && "success" in state) {
    return (
      <div
        role="status"
        tabIndex={-1}
        data-form-receipt=""
        ref={element => { element?.focus(); }}
        className="p-12 text-center"
        style={{ background: "#111111", border: "1px solid rgba(52,211,153,0.3)", borderLeft: "4px solid #34d399" }}
      >
        <h3 className="text-white text-2xl font-bold mb-3">Thank You</h3>
        <p className="text-slate-400 text-base leading-relaxed">
          Your testimonial has been submitted for review. We appreciate you sharing your experience with us.
        </p>
      </div>
    );
  }

  return (
    <div aria-busy={pending} onSubmitCapture={event => {
      // Block duplicate events before React queues a second server action.
      if (submitting.current) event.preventDefault();
      else submitting.current = true;
    }}>
      <form action={action}>
        <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
          <label htmlFor="testimonial-website">Website</label>
          <input
            id="testimonial-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>
        <Section>
          <SectionHeader number="1" title="Share Your Experience" subtitle="Tell us about your experience with Millstadt EMS." />

          <label className="flex items-center gap-3 cursor-pointer w-fit mb-8">
            <div className="relative">
              <input
                type="checkbox"
                name="anonymous"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-white/10 peer-checked:bg-[#f0b429] transition-colors" />
              <div className="absolute top-1 left-1 w-4 h-4 bg-white transition-transform peer-checked:translate-x-5" />
            </div>
            <span className="text-slate-300 text-sm font-bold uppercase tracking-widest select-none">Submit anonymously</span>
          </label>

          {!anonymous && (
            <div className="mb-6">
              <Label>Your Name (optional)</Label>
              <Input name="name" value={name} onChange={e => setName(e.target.value)} maxLength={80} />
            </div>
          )}

          <div>
            <Label required>Your Experience</Label>
            <Textarea
              name="message"
              required
              rows={7}
              maxLength={1000}
              placeholder="Tell us about your experience with Millstadt EMS..."
              minLength={15}
              value={message}
              onChange={e => setMessage(e.target.value)}
            />
            <div className="flex items-center justify-between mt-2">
              {state && "error" in state ? (
                <span role="alert" className="text-red-400 text-xs">{state.error}</span>
              ) : (
                <span className="text-slate-600 text-xs">Minimum 15 characters</span>
              )}
              <span className={`text-xs font-bold ${chars > 900 ? "text-amber-400" : "text-slate-600"}`}>
                {chars} / 1000
              </span>
            </div>
          </div>
        </Section>

        <PublicFormSecurityCheck
          action="testimonial"
          onTokenChange={setSecurityCheckToken}
          resetKey={securityCheckResetKey}
        />

        <button
          type="submit"
          aria-live="polite"
          disabled={pending}
          className="w-full py-4 bg-[#f0b429] hover:bg-[#d9a320] disabled:opacity-60 disabled:cursor-not-allowed text-[#040d1a] font-black text-sm uppercase tracking-widest transition-colors"
        >
          {pending ? "Submitting…" : "Submit Testimonial"}
        </button>

        <p className="text-slate-600 text-xs text-center leading-relaxed mt-6">
          All submissions are reviewed before being published. By submitting you agree to let us display your testimonial on this site.
        </p>
      </form>
    </div>
  );
}
