import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import ResumeEvaluatorPage from "./page";

describe("ResumeEvaluatorPage", () => {
  it("renders evaluator header and upload instructions", () => {
    render(<ResumeEvaluatorPage />);
    expect(screen.getByText("Resume Evaluator")).toBeInTheDocument();
    expect(
      screen.getByText("Browse a PDF, DOCX, or DOC file or drop it here")
    ).toBeInTheDocument();
  });
});
