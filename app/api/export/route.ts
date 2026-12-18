import { buildExportResponse } from "@/lib/export-response";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export function POST(request: Request) { return buildExportResponse(request); }
