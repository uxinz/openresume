import { NextResponse } from "next/server";

export const POST = async (request: Request) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 65000);
  try {
    const body = await request.json();
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "ollama_request_failed" },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    if ((error as Error).name === "AbortError") {
      return NextResponse.json({ error: "ollama_timeout" }, { status: 504 });
    }
    return NextResponse.json(
      { error: "ollama_unavailable" },
      { status: 503 }
    );
  } finally {
    clearTimeout(timeoutId);
  }
};
