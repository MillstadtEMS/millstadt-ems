/**
 * Transcribe a pager tone audio attachment using OpenAI Whisper.
 * Returns the transcript text, or null if transcription fails.
 */
export async function transcribeAudio(
  audioBuffer: Buffer,
  mimeType: string,
  filename: string
): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
    // Whisper API requires multipart/form-data
    const formData = new FormData();
    const blob = new Blob([new Uint8Array(audioBuffer)], { type: mimeType });
    formData.append("file", blob, filename);
    formData.append("model", "whisper-1");
    formData.append("language", "en");
    // Hint Whisper about EMS dispatch context to improve accuracy
    // Ask only for the call type: names, ages and addresses must never be steered into the transcript.
    formData.append("prompt", "EMS dispatch. Millstadt Ambulance Service. Call type.");

    const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: formData,
    });

    if (!res.ok) {
      console.error("Whisper API error:", res.status, await res.text());
      return null;
    }

    const data = await res.json() as { text: string };
    return data.text?.trim() ?? null;
  } catch (err) {
    console.error("Whisper transcription failed:", err);
    return null;
  }
}

// Generic call types only. Nothing outside this list can ever be published.
export const PUBLIC_CALL_TYPES = [
  "CHEST PAIN", "CARDIAC ARREST", "DIFFICULTY BREATHING", "SHORTNESS OF BREATH",
  "MOTOR VEHICLE ACCIDENT", "MVA", "VEHICLE ACCIDENT", "ACCIDENT WITH INJURIES",
  "FALL", "STROKE", "UNCONSCIOUS", "UNRESPONSIVE", "SEIZURE", "DIABETIC",
  "ALLERGIC REACTION", "OVERDOSE", "TRAUMA", "STABBING", "GUNSHOT", "SHOOTING",
  "FIRE", "STRUCTURE FIRE", "BRUSH FIRE", "MUTUAL AID", "LIFT ASSIST",
  "MEDICAL EMERGENCY", "MEDICAL CALL", "EMS CALL", "FIRST RESPONDER",
  "ABDOMINAL PAIN", "BACK PAIN", "HEMORRHAGE", "BLEEDING",
];

/**
 * B-016 [AUDIT C8]: return ONLY a call type from PUBLIC_CALL_TYPES found as whole words in the transcript, or null.
 * Transcript text itself is never returned: no free-text captures and no "longest sentence" fallback, because
 * those published patient names, ages and addresses to the public call ticker.
 */
export function extractNatureFromTranscript(transcript: string): string | null {
  const t = ` ${String(transcript || "").toUpperCase().replace(/[^A-Z0-9]+/g, " ")} `;
  // Longest first, so "STRUCTURE FIRE" wins over "FIRE".
  for (const type of [...PUBLIC_CALL_TYPES].sort((a, b) => b.length - a.length)) {
    if (t.includes(` ${type} `)) return type;
  }
  return null;
}
