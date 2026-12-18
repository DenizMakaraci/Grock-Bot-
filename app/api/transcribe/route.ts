// Forward the frontend's JSON or multipart body without buffering a whole video.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: "Cross-origin request refused." }, { status: 403 });
  }
  const type = request.headers.get("content-type") ?? "";
  if (!/^(application\/json|multipart\/form-data)(;|$)/i.test(type) || !request.body) {
    return Response.json({ error: "Send JSON or a file." }, { status: 415 });
  }
  const backend = process.env.TRANSCRIPTION_BASE_URL || "http://127.0.0.1:8000";
  try {
    const options: RequestInit & { duplex: "half" } = {
      method: "POST",
      headers: { "content-type": type },
      body: request.body,
      duplex: "half",
      redirect: "error",
      signal: AbortSignal.timeout(360000),
    };
    const response = await fetch(new URL("/api/transcribe", backend), options);
    const result = await response.json();
    if (!response.ok) {
      const error = typeof result?.detail === "string" ? result.detail : "Transcription failed.";
      return Response.json({ error }, { status: response.status });
    }
    if (![result?.title, result?.source, result?.transcript].every(
      value => typeof value === "string" && value.trim().length > 0
    )) {
      return Response.json({ error: "Incomplete transcription response." }, { status: 502 });
    }
    return Response.json(result);
  } catch {
    return Response.json({ error: "Cannot reach transcription. Paste a transcript or check the Python server." }, { status: 502 });
  }
}
