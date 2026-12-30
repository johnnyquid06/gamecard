// node outils/version.js : met à jour le numéro de version des fichiers dans index.html (ecran.js?v=...).
// Le numéro vient du contenu : un fichier modifié change d'adresse, donc le navigateur ne ressort pas l'ancien.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const RACINE = path.join(__dirname, ".."), PAGE = path.join(RACINE, "index.html");
const numero = (f) => crypto.createHash("sha1").update(fs.readFileSync(path.join(RACINE, f), "utf8").replace(/\r\n/g, "\n")).digest("hex").slice(0, 8);
const versionner = (html) => html.replace(/(src|href)="([\w-]+\.(?:js|css))(?:\?v=\w+)?"/g, (_, a, f) => `${a}="${f}?v=${numero(f)}"`);
const aJour = () => { const t = fs.readFileSync(PAGE, "utf8"); return versionner(t) === t; };
if (require.main === module) { fs.writeFileSync(PAGE, versionner(fs.readFileSync(PAGE, "utf8"))); console.log("Versions à jour."); }
module.exports = { aJour };
