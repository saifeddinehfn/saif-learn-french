import { voiceWav } from "./voice.mjs";
const base = "https://generativelanguage.googleapis.com/v1beta/";
const chunkFields = ["corrected", "translation", "usageAr", "howAr", "timeAr", "example"];
const chunkGuidance =
  "Dans corrected, donne une phrase complète et idiomatique qu’un francophone dirait spontanément dans le contexte fourni. Tu peux reformuler au-delà de la grammaire. Conserve l’intention et le registre. Dans translation, rends le sens de cette phrase en arabe standard moderne naturel, sans calque ni traduction mot à mot. Dans usageAr, explique dans quelles situations et avec qui la dire, et indique le registre. Dans howAr, explique brièvement en arabe standard moderne la construction réutilisable, ce que l’apprenant peut remplacer et les accords utiles. Dans timeAr, nomme le temps ou le mode en français et explique en arabe standard moderne quand on l’emploie, en distinguant le temps grammatical du moment de l’action. Si c’est une expression figée sans verbe, indique-le. Dans example, donne une autre phrase française naturelle complète et prête à lire. Aucun dialecte arabe ni transcription phonétique.";
const tasks = {
  chunk: [chunkGuidance, chunkFields],
  recording: [
    "Transcris d’abord fidèlement le français de l’enregistrement dans transcript. Si aucun français n’est intelligible, renvoie des chaînes vides. Pour les autres champs, pars de la transcription. " + chunkGuidance,
    ["transcript", ...chunkFields],
  ],
  passage: [
    "Écris un texte oral naturel en français sur la situation demandée. Adapte-le au niveau CECR fourni, 550 à 650 mots, pour une narration de trois minutes ou plus, sans titres ni notes pour le narrateur.",
    ["passage"],
  ],
};
async function request(path, key, body, signal) {
  if (!key?.trim()) throw Error("Ajoutez votre clé dans Réglages Gemini.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);
  try {
    const r = await fetch(base + path, {
      method: "POST",
      credentials: "omit",
      cache: "no-store",
      redirect: "error",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key.trim(),
      },
      body: JSON.stringify(body),
      signal: signal ? AbortSignal.any([controller.signal, signal]) : controller.signal,
    });
    if (!r.ok)
      throw Error(
        {
          400: "Clé ou demande refusée. Vérifiez vos réglages Gemini.",
          401: "Clé Gemini invalide.",
          403: "Accès refusé. Vérifiez la clé et ses restrictions.",
          404: "Ce modèle Gemini est indisponible pour cette clé.",
          429: "Quota Gemini atteint. Réessayez plus tard.",
        }[r.status] || "Gemini est momentanément indisponible.",
      );
    return await r.json();
  } catch (e) {
    if (e.name === "AbortError" || e instanceof TypeError)
      throw Error("Connexion à Gemini interrompue. Réessayez.");
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
export async function generate(key, task, context, recording) {
  if (!key?.trim()) throw Error("Ajoutez votre clé dans Réglages Gemini.");
  const [instruction, keys] = tasks[task];
  const parts = [{ text: JSON.stringify(context) }];
  if (recording) {
    if (recording.size > 12 * 1024 * 1024)
      throw Error(
        "Enregistrement trop long. Essayez une prise plus courte.",
      );
    const wav = await voiceWav(recording);
    const data = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = () => reject(Error("Enregistrement illisible."));
      reader.readAsDataURL(wav);
    });
    parts.push({ inlineData: { mimeType: wav.type, data } });
  }
  const response = await request(
    "models/gemini-3.5-flash-lite:generateContent",
    key,
    {
      systemInstruction: { parts: [{ text: instruction }] },
      contents: [{ role: "user", parts }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: Object.fromEntries(
            keys.map((k) => [k, { type: "STRING" }]),
          ),
          required: keys,
        },
      },
    },
  );
  let data;
  try {
    data = JSON.parse(
      response.candidates[0].content.parts
        .filter((p) => !p.thought)
        .map((p) => p.text || "")
        .join(""),
    );
  } catch {}
  if (!keys.every((k) => typeof data?.[k] === "string" && data[k].trim()))
    throw Error(
      recording
        ? "Aucune expression française reconnue. Réenregistrez votre chunk."
        : "Réponse incomplète. Réessayez.",
    );
  return data;
}
export async function narrate(key, text, { conversational = false, signal } = {}) {
  const r = await request("interactions", key, {
    model: "gemini-3.8-flash-tts",
    store: false,
    input: [
      {
        type: "user_input",
        content: [
          {
            type: "text",
            text,
            annotations: [
              {
                type: "speech_metadata",
                style: conversational
                  ? "Français parlé de France, comme dans une vraie conversation. Intonation naturelle adaptée à la phrase, articulation claire, rythme quotidien."
                  : "Français naturel, articulation claire, débit modéré.",
              },
            ],
          },
        ],
      },
    ],
    response_format: { type: "audio", mime_type: "audio/wav" },
    generation_config: { speech_config: [{ voice: "Kore" }] },
  }, signal);
  const audio = r.steps
    ?.filter((s) => s.type === "model_output")
    .flatMap((s) => s.content || [])
    .find((p) => p.type === "audio" && p.data);
  if (!audio)
    throw Error(
      "Audio indisponible. Réessayez ou utilisez la voix de l’appareil.",
    );
  return new Blob([Uint8Array.from(atob(audio.data), (c) => c.charCodeAt(0))], {
    type: audio.mime_type || "audio/wav",
  });
}
