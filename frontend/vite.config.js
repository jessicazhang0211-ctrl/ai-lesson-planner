import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const authEntries = ["login.html", "register.html", "student/login.html", "student/register.html"];

// Vite serves publicDir in development and copies it into the build. Keep large
// export libraries off the login page and make math rendering work without a CDN.
function prepareVendorAssets() {
  const publicDir = path.join(root, "node_modules/.planner-public");
  const assets = {
    "pptxgenjs/dist/pptxgen.bundle.js": "pptxgen.bundle.js",
    "jspdf/dist/jspdf.umd.min.js": "jspdf.umd.min.js",
    "katex/dist/katex.min.js": "katex/katex.min.js",
    "katex/dist/katex.min.css": "katex/katex.min.css",
    "katex/dist/contrib/auto-render.min.js": "katex/contrib/auto-render.min.js",
    "katex/dist/fonts": "katex/fonts"
  };
  for (const pkg of ["katex", "jspdf", "pptxgenjs"]) {
    const license = fs.readdirSync(path.join(root, "node_modules", pkg)).find(name => /^license(\.|$)/i.test(name));
    if (license) assets[`${pkg}/${license}`] = `${pkg}-LICENSE.txt`;
  }
  for (const [src, dest] of Object.entries(assets)) {
    fs.cpSync(path.join(root, "node_modules", src), path.join(publicDir, "vendor", dest), {recursive: true});
  }
  return publicDir;
}

function copyWorkspacePages() {
  return {
    name: "copy-workspace-pages",
    apply: "build",
    writeBundle({ dir }) {
      for (const entry of ["assets", "js", "teacher", "student"]) {
        fs.cpSync(path.join(root, entry), path.join(dir, entry), {
          recursive: true,
          filter: file => !authEntries.includes(path.relative(root, file).split(path.sep).join("/"))
        });
      }
    }
  };
}

const proxy = { "/api": { target: "http://127.0.0.1:5000", changeOrigin: true } };
export default defineConfig({
  plugins: [react(), copyWorkspacePages()],
  publicDir: prepareVendorAssets(),
  build: { rollupOptions: { input: ["index.html", ...authEntries].map(page => path.join(root, page)) } },
  server: { port: 8001, strictPort: false, proxy },
  preview: { port: 4173, proxy }
});
