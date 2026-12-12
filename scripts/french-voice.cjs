// Standalone meSpeak worker (GPL). Distribute the corresponding sources too.
const fs = require("node:fs");
const dest = "out/voice";
fs.mkdirSync(dest, {recursive:true});
const worker = `
const voice = require("mespeak");
if (!voice.isConfigLoaded()) voice.loadConfig(require("mespeak/src/mespeak_config.json"));
voice.loadVoice(require("mespeak/voices/fr.json"));
self.onmessage = ({data}) => {
  try {
    const wav = voice.speak(data.text, {voice:"fr",speed:data.speed,rawdata:"arraybuffer"});
    if (!wav || wav.byteLength < 48) throw Error("Empty audio");
    self.postMessage({id:data.id,wav}, [wav]);
  } catch (error) { self.postMessage({id:data.id,error:String(error)}); }
};
`;
require("esbuild").buildSync({
  stdin:{contents:worker,resolveDir:process.cwd()},bundle:true,platform:"browser",
  external:["fs","path","crypto","child_process"],outfile:dest+"/fr.js",
  banner:{js:"/* meSpeak 2.0.2 (GPL) by Norbert Landsteiner, based on eSpeak. Source and build instructions: /voice/source.txt */"}
});
fs.copyFileSync(__filename,dest+"/source.txt");
fs.appendFileSync(dest+"/source.txt","\n// Rebuild with Node 22: npm install mespeak@2.0.2 esbuild@0.28.2, then run node source.txt. Original source below.\n");
for(const name of ["src/index.js","src/ESpeak.js","src/mespeak_config.json","voices/fr.json","README.md"]) {
  fs.copyFileSync("node_modules/mespeak/"+name,dest+"/"+name.split("/").pop()+".txt");
  fs.appendFileSync(dest+"/source.txt","// "+name+" -> "+name.split("/").pop()+".txt\n");
}
