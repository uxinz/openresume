export const detectPdfHasImages = async (fileUrl: string) => {
  const pdfjs =
    process.env.NODE_ENV === "test"
      ? await import("pdfjs-dist/build/pdf")
      : await import(/* webpackIgnore: true */ "/pdfjs/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc =
    process.env.NODE_ENV === "test"
      ? "pdfjs-dist/build/pdf.worker.mjs"
      : "/pdfjs/pdf.worker.mjs";
  const pdfFile = await pdfjs.getDocument(fileUrl).promise;
  const imageOps = new Set<number>([
    pdfjs.OPS.paintImageXObject,
    pdfjs.OPS.paintImageXObjectRepeat,
    pdfjs.OPS.paintInlineImageXObject,
  ]);

  for (let i = 1; i <= pdfFile.numPages; i++) {
    const page = await pdfFile.getPage(i);
    const operatorList = await page.getOperatorList();
    if (operatorList.fnArray.some((fn) => imageOps.has(fn))) {
      return true;
    }
  }

  return false;
};
