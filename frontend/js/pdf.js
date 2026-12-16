// Share downloaded bytes, never a jsPDF document or its per-document font registry.
(() => {
  const filename = "SanJiZiHaiSongGBK-2.ttf";
  const family = "SanJiZiHaiSongGBK";
  let loading;

  function loadScript() {
    if (window.jspdf?.jsPDF) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "/vendor/jspdf.umd.min.js";
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  async function loadFont() {
    const response = await fetch("/assets/fonts/" + filename);
    if (!response.ok) throw new Error("Unable to load PDF font");
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  window.createPlannerPDF = async function () {
    if (!loading) loading = Promise.all([loadScript(), loadFont()]).catch(error => {
      loading = null;
      throw error;
    });
    const [, font] = await loading;
    const doc = new window.jspdf.jsPDF({ unit: "pt", format: "a4", putOnlyUsedFonts: true });
    doc.addFileToVFS(filename, font);
    doc.addFont(filename, family, "normal");
    doc.addFont(filename, family, "bold");
    doc.setFont(family, "normal");
    return doc;
  };
})();
