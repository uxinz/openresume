import { detectPdfHasImages } from "lib/parse-resume-from-pdf/detect-pdf-images";

jest.mock("pdfjs-dist/build/pdf", () => ({
  OPS: {
    paintImageXObject: 1,
    paintImageXObjectRepeat: 2,
    paintInlineImageXObject: 3,
  },
  GlobalWorkerOptions: {},
  getDocument: jest.fn(),
}));

const pdfjs = jest.requireMock("pdfjs-dist/build/pdf");

describe("detectPdfHasImages", () => {
  it("returns true when image operators are found", async () => {
    pdfjs.getDocument.mockReturnValue({
      promise: Promise.resolve({
        numPages: 1,
        getPage: async () => ({
          getOperatorList: async () => ({ fnArray: [1, 99] }),
        }),
      }),
    });

    await expect(detectPdfHasImages("file://test.pdf")).resolves.toBe(true);
  });

  it("returns false when no image operators are found", async () => {
    pdfjs.getDocument.mockReturnValue({
      promise: Promise.resolve({
        numPages: 1,
        getPage: async () => ({
          getOperatorList: async () => ({ fnArray: [99] }),
        }),
      }),
    });

    await expect(detectPdfHasImages("file://test.pdf")).resolves.toBe(false);
  });
});
