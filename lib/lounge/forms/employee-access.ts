import type { FormInstance, FormSignature } from "./db";
import type { FormSpec } from "./registry";

export function employeeCanReadForm(form: FormInstance, employeeId: string) {
  return form.employeeId === employeeId && (
    (form.status === "finalized" && form.share.visibleToEmployee) ||
    (form.status === "draft" && (
      form.assignmentId !== null || form.createdById === employeeId || form.share.visibleToEmployee
    ))
  );
}

export function employeeFormSummary(form: FormInstance) {
  const { id, formType, status, createdAt, finalizedAt, pdfUrl, pdfFilename } = form;
  return { id, formType, status, createdAt, finalizedAt, pdfUrl, pdfFilename };
}

export function employeeFormView(form: FormInstance, spec: FormSpec) {
  const sections = spec.sections.filter(section => !section.adminOnly);
  const fields = sections.flatMap(section => section.fields);
  const editable = form.status === "draft" && !form.signatures.some(s => s.who === "employee");
  const canFill = spec.employeeFillable && form.signatures.length === 0;
  const editableKeys = fields.filter(field => editable && (
    canFill || ["employeeComments", "employeeResponse", "employeeResponseText"].includes(field.key)
  )).map(field => field.key);

  return {
    form: {
      ...employeeFormSummary(form),
      data: Object.fromEntries(fields.map(({ key }) => [key, form.data[key]])),
      editableKeys,
      signed: form.signatures.some(sig => sig.who === "employee"),
      updatedAt: form.updatedAt,
    },
    spec: { id: spec.id, label: spec.label, pdfTitle: spec.pdfTitle, sections, signatures: spec.signatures },
  };
}

interface EmployeeChanges {
  data: Record<string, unknown>;
  signatures: FormSignature[];
  refusedToSign: string[];
}
type Validation = { error: string; status: number } | { changes: EmployeeChanges };

// Never accept a replacement signature list, staff fields, or a client timestamp.
export function employeeFormChanges(form: FormInstance, spec: FormSpec, body: unknown): Validation {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid request.", status: 400 };
  }
  const input = body as Record<string, unknown>;
  if (form.status !== "draft" || form.signatures.some(s => s.who === "employee") ||
      input.updatedAt !== form.updatedAt) {
    return { error: "This form changed. Reopen it to check the current version.", status: 409 };
  }
  if (input.signatures !== undefined || input.refusedToSign !== undefined) {
    return { error: "Reopen this form before signing.", status: 409 };
  }
  if (!input.data || typeof input.data !== "object" || Array.isArray(input.data)) {
    return { error: "Enter the form details.", status: 400 };
  }
  const { form: view } = employeeFormView(form, spec);
  const editable = new Set(view.editableKeys);
  const fields = spec.sections.flatMap(s => s.fields);
  const data = { ...form.data };
  for (const [key, value] of Object.entries(input.data)) {
    const field = fields.find(item => item.key === key);
    if (!editable.has(key) || !field) return { error: "This field is read-only.", status: 403 };
    if (field.type === "checkbox" ? typeof value !== "boolean" : typeof value !== "string") {
      return { error: "Check the value for " + field.label + ".", status: 400 };
    }
    if (field.type === "select" && value && !field.options?.includes(String(value))) {
      return { error: "Pick an option for " + field.label + ".", status: 400 };
    }
    if (value && field.type === "date") {
      const parsed = new Date(String(value) + "T00:00:00Z");
      if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
        return { error: "Check the date for " + field.label + ".", status: 400 };
      }
    }
    data[key] = value;
  }
  const signatures = [...form.signatures];
  let refusedToSign = form.refusedToSign;
  if (input.signature !== undefined) {
    if (!spec.signatures.some(s => s.who === "employee")) {
      return { error: "No employee signature requested.", status: 403 };
    }
    const missing = fields.find(field => field.required && editable.has(field.key) &&
      (data[field.key] == null || !String(data[field.key]).trim()));
    if (missing) return { error: missing.label + " is required.", status: 400 };
    if (spec.id === "leave_request" && String(data.endDate) < String(data.startDate)) {
      return { error: "The end date must be on or after the start date.", status: 400 };
    }
    const sig = input.signature as Partial<FormSignature> | null;
    if (!sig || sig.who !== "employee" || typeof sig.printedName !== "string" || !sig.printedName.trim() ||
        typeof sig.role !== "string" || !sig.role.trim() || typeof sig.signatureDataUrl !== "string" ||
        sig.signatureDataUrl.length > 1_500_000 || !/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+={0,2}$/.test(sig.signatureDataUrl)) {
      return { error: "Enter your name and sign in the signature box.", status: 400 };
    }
    signatures.push({
      who: "employee", printedName: sig.printedName.trim(), role: sig.role.trim(),
      signatureDataUrl: sig.signatureDataUrl, signedAt: new Date().toISOString(),
    });
    refusedToSign = refusedToSign.filter(who => who !== "employee");
  }
  return { changes: { data, signatures, refusedToSign } };
}
