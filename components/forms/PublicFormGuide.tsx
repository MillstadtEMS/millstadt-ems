"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// These controls share a visible group title. Give each a specific spoken
// name so an expiration date cannot be confused with the license number.
const grouped: Record<string, string> = {
  hs_name: "High school name", hs_grad: "High school graduation year",
  primary_license_type: "Primary license type", primary_license_state: "Primary license state",
  primary_license_number: "Primary license number", primary_license_expiry: "Primary license expiration",
  add_license_type: "Additional license type", add_license_state: "Additional license state",
  add_license_number: "Additional license number", add_license_expiry: "Additional license expiration",
  nremt_level: "NREMT level", nremt_number: "NREMT number", nremt_expiry: "NREMT expiration",
};

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

export default function PublicFormGuide({ index = false }: { index?: boolean }) {
  const pathname = usePathname();
  const prefix = useId();
  const serial = useRef(0);
  const sections = useRef<HTMLElement[]>([]);
  const [titles, setTitles] = useState<string[]>([]);

  useEffect(() => {
    const main = document.getElementById("main-content");
    if (!main) return;

    // Accessible names and focus destinations only. Never inspect values,
    // intercept form events, or touch security, hidden or signature controls.
    function connect() {
      const form = main?.querySelector<HTMLFormElement>('form:has(> [aria-label="Security check"])');
      const list = index && form ? Array.from(form.querySelectorAll<HTMLElement>("h2")) : [];
      if (index && (list.length !== sections.current.length || list.some((el, i) => el !== sections.current[i]))) {
        sections.current = list;
        setTitles(list.map(el => el.textContent?.trim() ?? ""));
      }
      if (!form) return;
      // Make the question audible along with each group of answer options.
      for (const options of form.querySelectorAll<HTMLElement>(".grid")) {
        if (!options.querySelector(":scope > label > input[type=radio], :scope > label > input[type=checkbox]")) continue;
        const sibling = options.previousElementSibling;
        const title = sibling instanceof HTMLLabelElement ? sibling : options.closest(".p-5.mb-4")?.querySelector("h2");
        if (!title || options.hasAttribute("aria-labelledby")) continue;
        if (!title.id) title.id = prefix + "-question-" + (++serial.current);
        const radio = options.querySelector('input[type="radio"]');
        options.setAttribute("role", radio ? "radiogroup" : "group");
        options.setAttribute("aria-labelledby", title.id);
        if (radio?.hasAttribute("required")) options.setAttribute("aria-required", "true");
      }
      for (const field of form.querySelectorAll<Control>("input[name], textarea[name], select[name]")) {
        if (field.name === "website" || field.type === "hidden" || field.type === "file" ||
            field.closest('[aria-hidden="true"], [aria-label="Security check"], label') ||
            field.labels?.length || field.hasAttribute("aria-label") || field.hasAttribute("aria-labelledby")) continue;
        const hint = field.previousElementSibling instanceof HTMLParagraphElement
          ? field.previousElementSibling : null;
        const previous = hint ? hint.previousElementSibling : field.previousElementSibling;
        if (previous instanceof HTMLLabelElement && !previous.control && !previous.htmlFor) {
          if (!field.id) field.id = prefix + "-field-" + (++serial.current);
          previous.htmlFor = field.id;
          if (hint && !field.hasAttribute("aria-describedby")) {
            if (!hint.id) hint.id = prefix + "-hint-" + (++serial.current);
            field.setAttribute("aria-describedby", hint.id);
          }
        } else if (Object.hasOwn(grouped, field.name)) {
          field.setAttribute("aria-label", grouped[field.name]);
        }
      }
    }
    connect();
    // Conditional fields, employment rows and newly mounted request pages.
    const observer = new MutationObserver(changes => {
      if (changes.some(change => [...change.addedNodes, ...change.removedNodes].some(node =>
        node instanceof HTMLElement && (node.matches("form, input, textarea, select") ||
          node.querySelector("form, input, textarea, select"))))) connect();
    });
    observer.observe(main, { childList: true, subtree: true });
    // A partly visible field may receive focus without native scrolling.
    // Only compensate when the fixed navigation would cover the field.
    let frame = 0;
    function reveal(event: FocusEvent) {
      const field = event.target;
      if (!(field instanceof HTMLElement) || !field.matches("textarea[name], select[name], input[name]:not([type=hidden],[type=file],[name=website])") ||
          !field.closest('form:has(> [aria-label="Security check"])') ||
          field.closest('[aria-hidden="true"], [aria-label="Security check"]')) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!field.isConnected || document.activeElement !== field) return;
        const rect = field.getBoundingClientRect();
        const header = document.querySelector(".mems-nav-bar")?.getBoundingClientRect().bottom ?? 0;
        const top = Math.max(header, parseFloat(document.documentElement.style.getPropertyValue("--public-header-height")) || 0) + 12;
        const bottom = Math.min(window.innerHeight, document.querySelector("[data-menu-tabs]")?.getBoundingClientRect().top || window.innerHeight) - 12;
        if (!rect.height || rect.height > bottom - top) return;
        const delta = Math.min(0, rect.top - top) || Math.max(0, rect.bottom - bottom);
        if (delta) window.scrollBy({ top: delta, behavior: "instant" });
      });
    }
    main.addEventListener("focusin", reveal);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      main.removeEventListener("focusin", reveal);
    };
  }, [index, pathname, prefix]);

  if (!index || titles.length < 2) return null;
  return (
    <nav aria-label="Application sections" className="application-guide wrap">
      <label htmlFor={prefix}>Jump to a section</label>
      <select id={prefix} defaultValue="" onChange={event => {
        const select = event.currentTarget;
        const title = sections.current[select.selectedIndex - 1];
        if (!title?.isConnected) return;
        select.selectedIndex = 0;
        title.tabIndex = -1;
        title.focus({ preventScroll: true });
        title.scrollIntoView({ block: "start", behavior: "instant" });
      }}>
        <option value="">Choose a section</option>
        {titles.map((title, i) => <option value={i} key={i}>{i + 1}. {title}</option>)}
      </select>
    </nav>
  );
}
