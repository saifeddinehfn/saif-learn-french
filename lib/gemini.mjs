import { voiceWav } from "./voice.mjs";
const base = "https://generativelanguage.googleapis.com/v1beta/";
const tasks = {
  speaking: [
    "Transcris fidèlement l'audio français, y compris les erreurs. Si aucun français intelligible, renvoie des chaînes vides. Reformule naturellement sans inventer de faits, au niveau demandé. Dans mistakes, liste les erreurs réellement entendues avec original, correction, règle grammaticale à étudier et explication en français simple et arabe standard. Dans recurring, distingue les erreurs répétées dans cet audio et celles corroborées par les analyses précédentes fournies; ne prétends pas à une récurrence sans preuve. Dans advice, donne un exercice concret bilingue. Toutes les valeurs sont des chaînes.",
    ["transcript", "improved", "mistakes", "recurring", "advice"],
  ],
  chunk: [
    "Corrige uniquement les erreurs de français sans changer le sens ni le registre, puis traduis le chunk corrigé en arabe standard moderne. Explique brièvement, en français puis en arabe standard moderne, quand et avec qui l’employer. Renvoie la phrase corrigée dans corrected. Donne un exemple français naturel. Tiens compte du contexte fourni. Dans example, donne une formule réutilisable, explique étape par étape comment construire la phrase et pourquoi chaque élément est utilisé, en français simple puis en arabe standard, avec deux exemples traduits. Aucune transcription phonétique.",
    ["corrected", "translation", "usageFr", "usageAr", "example"],
  ],
  recording: [
    "Transcris fidèlement le chunk français de cet enregistrement. Si aucune expression française n’est intelligible, renvoie des chaînes vides. Traduis ensuite en arabe standard moderne, puis explique quand l’employer en français et en arabe standard moderne avec un exemple, une formule réutilisable et une explication étape par étape de la construction en français puis en arabe standard, avec deux exemples traduits. Aucune transcription phonétique.",
    ["transcript", "translation", "usageFr", "usageAr", "example"],
  ],
  passage: [
    "Écris un texte oral naturel en français sur la situation demandée. Adapte-le au niveau CECR fourni, 550 à 650 mots, pour une narration de trois minutes ou plus, sans titres ni notes pour le narrateur.",
    ["passage"],
  ],
  book: [
    "Évalue si cet extrait du livre convient au niveau CECR de l’apprenant, en tenant compte de ses expressions difficiles. Donne un verdict nuancé en français, une explication en arabe standard moderne et un conseil concret. Base ton estimation uniquement sur cet extrait.",
    ["verdict", "reasonAr", "tip"],
  ],
};
async function request(path, key, body) {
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
      signal: controller.signal,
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
export async function narrate(key, text) {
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
                style: "Français naturel, articulation claire, débit modéré.",
              },
            ],
          },
        ],
      },
    ],
    response_format: { type: "audio" },
    generation_config: { speech_config: [{ voice: "Kore" }] },
  });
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
