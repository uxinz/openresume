import * as mammoth from "mammoth/mammoth.browser";

export const parseResumeFromDocx = async (file: File) => {
  const arrayBuffer = await file.arrayBuffer();
  const { value } = await mammoth.extractRawText({ arrayBuffer });
  return value;
};
