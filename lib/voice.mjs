// Mobile Safari and Chromium record in different containers. Normalize recordings to mono PCM WAV.
export function encodeWav(samples, rate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2),
    v = new DataView(buffer);
  function label(offset, string) {
    for (let i = 0; i < string.length; i++)
      v.setUint8(offset + i, string.charCodeAt(i));
  }
  label(0, "RIFF");
  v.setUint32(4, buffer.byteLength - 8, true);
  label(8, "WAVE");
  label(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  label(36, "data");
  v.setUint32(40, buffer.byteLength - 44, true);
  samples.forEach((s, i) =>
    v.setInt16(
      44 + i * 2,
      Math.max(-1, Math.min(1, s)) * (s < 0 ? 32768 : 32767),
      true,
    ),
  );
  return new Blob([buffer], { type: "audio/wav" });
}
export async function voiceWav(blob) {
  const rate = 16000,
    Context = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!Context)
    throw Error("Le décodage audio est indisponible sur cet appareil.");
  let decoded;
  try {
    decoded = await new Context(1, 1, rate).decodeAudioData(
      await blob.arrayBuffer(),
    );
  } catch {
    throw Error(
      "Prise audio illisible. Enregistrez à nouveau votre expression.",
    );
  }
  const context = new Context(
      1,
      Math.max(1, Math.ceil(decoded.duration * rate)),
      rate,
    ),
    source = context.createBufferSource();
  source.buffer = decoded;
  source.connect(context.destination);
  source.start();
  const mono = await context.startRendering();
  return encodeWav(mono.getChannelData(0), rate);
}
