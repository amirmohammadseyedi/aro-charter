import fs from "fs";

const s = fs.readFileSync("src/App.jsx", "utf8");
const start = s.indexOf("const CSS = `") + 11;
const end = s.indexOf("`;", start);
const css = s.slice(start, end);
fs.mkdirSync("src/styles", { recursive: true });
fs.writeFileSync("src/styles/app.css", css);
console.log("written", css.length);
