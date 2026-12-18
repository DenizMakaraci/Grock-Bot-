module.exports = [
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[project]/lib/export-client.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ExportClientError",
    ()=>ExportClientError,
    "copyPrompt",
    ()=>copyPrompt,
    "downloadExportFile",
    ()=>downloadExportFile,
    "exportSkill",
    ()=>exportSkill,
    "filenameFromContentDisposition",
    ()=>filenameFromContentDisposition
]);
class ExportClientError extends Error {
    status;
    issues;
    constructor(message, status, issues){
        super(message);
        this.name = "ExportClientError";
        this.status = status;
        this.issues = issues;
    }
}
function filenameFromContentDisposition(header) {
    if (!header) return null;
    const encoded = header.match(/filename\*=UTF-8''([^;]+)/i);
    if (encoded?.[1]) {
        try {
            return decodeURIComponent(encoded[1].trim());
        } catch  {
            return encoded[1].trim();
        }
    }
    const quoted = header.match(/filename="([^"]+)"/i);
    return quoted?.[1] ?? null;
}
async function exportSkill(skill, format, init) {
    const response = await fetch(init?.endpoint ?? "/api/export", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            skill,
            format
        }),
        signal: init?.signal
    });
    if (!response.ok) {
        let message = `Export failed (${response.status}).`;
        let issues;
        try {
            const data = await response.json();
            if (data.error) message = data.error;
            issues = data.issues;
        } catch  {
        // Non-JSON errors still surface the status.
        }
        throw new ExportClientError(message, response.status, issues);
    }
    if (format === "prompt") {
        const data = await response.json();
        if (!data.prompt) {
            throw new ExportClientError("Export response did not include a prompt.", response.status);
        }
        return {
            kind: "prompt",
            prompt: data.prompt,
            slug: data.slug ?? "",
            warnings: data.warnings ?? []
        };
    }
    const blob = await response.blob();
    const filename = filenameFromContentDisposition(response.headers.get("Content-Disposition")) ?? (format === "zip" ? "skill.zip" : "SKILL.md");
    const reviewCodes = (response.headers.get("X-Reskill-Review-Codes") ?? "").split(",").map((code)=>code.trim()).filter(Boolean);
    return {
        kind: "file",
        blob,
        filename,
        reviewCodes
    };
}
function downloadExportFile(file) {
    const url = URL.createObjectURL(file.blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = file.filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
}
async function copyPrompt(prompt) {
    await navigator.clipboard.writeText(prompt);
}
}),
"[project]/components/export-preview.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ExportPreview",
    ()=>ExportPreview
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$export$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/export-client.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
const actions = [
    {
        format: "markdown",
        label: "SKILL.md",
        hint: "Single file"
    },
    {
        format: "zip",
        label: "Package",
        hint: "Folder inside a zip"
    },
    {
        format: "prompt",
        label: "Prompt",
        hint: "Paste anywhere"
    }
];
function ExportPreview({ skill }) {
    const [busy, setBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [prompt, setPrompt] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [note, setNote] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    async function run(format) {
        setBusy(format);
        setError(null);
        setNote(null);
        try {
            const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$export$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["exportSkill"])(skill, format);
            if (result.kind === "prompt") {
                setPrompt(result.prompt);
                setNote(result.warnings.length ? `Review ${result.warnings.map((flag)=>flag.code).join(", ")}` : "Prompt is ready to copy.");
                return;
            }
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$export$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["downloadExportFile"])(result);
            setNote(result.filename);
        } catch (caught) {
            setError(caught instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$export$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ExportClientError"] ? caught.message : "Export failed.");
        } finally{
            setBusy(null);
        }
    }
    async function copy() {
        if (!prompt) return;
        setBusy("copy");
        setError(null);
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$export$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["copyPrompt"])(prompt);
            setNote("Copied.");
        } catch  {
            setError("Clipboard copy failed.");
        } finally{
            setBusy(null);
        }
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "border border-[var(--line)] bg-[var(--sheet)]",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-baseline justify-between border-b border-[var(--line)] px-4 py-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        className: "text-[13px] text-[var(--muted)]",
                        children: "Take it with you"
                    }, void 0, false, {
                        fileName: "[project]/components/export-preview.tsx",
                        lineNumber: 56,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "font-mono text-[11px] text-[var(--muted)]",
                        children: "POST /api/export"
                    }, void 0, false, {
                        fileName: "[project]/components/export-preview.tsx",
                        lineNumber: 57,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/export-preview.tsx",
                lineNumber: 55,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid sm:grid-cols-3",
                children: actions.map((action)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: `border-b border-[var(--line)] px-4 py-4 text-left last:border-b-0 disabled:opacity-50 sm:border-r sm:border-b-0 sm:last:border-r-0 ${busy === action.format ? "export-busy" : ""}`,
                        disabled: busy !== null,
                        onClick: ()=>run(action.format),
                        type: "button",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "block text-[15px]",
                                children: busy === action.format ? "Working" : action.label
                            }, void 0, false, {
                                fileName: "[project]/components/export-preview.tsx",
                                lineNumber: 70,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "mt-1 block text-[12px] text-[var(--muted)]",
                                children: action.hint
                            }, void 0, false, {
                                fileName: "[project]/components/export-preview.tsx",
                                lineNumber: 71,
                                columnNumber: 13
                            }, this)
                        ]
                    }, action.format, true, {
                        fileName: "[project]/components/export-preview.tsx",
                        lineNumber: 61,
                        columnNumber: 11
                    }, this))
            }, void 0, false, {
                fileName: "[project]/components/export-preview.tsx",
                lineNumber: 59,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-center justify-between gap-4 border-t border-[var(--line)] px-4 py-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: `text-[13px] ${error ? "text-[var(--warn)]" : "text-[var(--muted)]"}`,
                        children: error ?? note ?? "Markdown, a zip package, or a prompt that does not claim permanent memory."
                    }, void 0, false, {
                        fileName: "[project]/components/export-preview.tsx",
                        lineNumber: 76,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "shrink-0 border border-[var(--ink)] px-3 py-1.5 text-[13px] disabled:opacity-40",
                        disabled: !prompt || busy !== null,
                        onClick: copy,
                        type: "button",
                        children: busy === "copy" ? "Copying" : "Copy prompt"
                    }, void 0, false, {
                        fileName: "[project]/components/export-preview.tsx",
                        lineNumber: 79,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/export-preview.tsx",
                lineNumber: 75,
                columnNumber: 7
            }, this),
            prompt ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("pre", {
                className: "max-h-80 overflow-auto border-t border-[var(--line)] px-4 py-3 font-mono text-[12px] leading-6 whitespace-pre-wrap",
                children: prompt
            }, void 0, false, {
                fileName: "[project]/components/export-preview.tsx",
                lineNumber: 89,
                columnNumber: 9
            }, this) : null
        ]
    }, void 0, true, {
        fileName: "[project]/components/export-preview.tsx",
        lineNumber: 54,
        columnNumber: 5
    }, this);
}
}),
"[project]/node_modules/next/dist/server/route-modules/app-page/module.compiled.js [app-ssr] (ecmascript)", ((__turbopack_context__, module, exports) => {
"use strict";

if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
;
else {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    else {
        if ("TURBOPACK compile-time truthy", 1) {
            if ("TURBOPACK compile-time truthy", 1) {
                module.exports = __turbopack_context__.r("[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)");
            } else //TURBOPACK unreachable
            ;
        } else //TURBOPACK unreachable
        ;
    }
} //# sourceMappingURL=module.compiled.js.map
}),
"[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)", ((__turbopack_context__, module, exports) => {
"use strict";

module.exports = __turbopack_context__.r("[project]/node_modules/next/dist/server/route-modules/app-page/module.compiled.js [app-ssr] (ecmascript)").vendored['react-ssr'].ReactJsxDevRuntime; //# sourceMappingURL=react-jsx-dev-runtime.js.map
}),
"[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)", ((__turbopack_context__, module, exports) => {
"use strict";

module.exports = __turbopack_context__.r("[project]/node_modules/next/dist/server/route-modules/app-page/module.compiled.js [app-ssr] (ecmascript)").vendored['react-ssr'].React; //# sourceMappingURL=react.js.map
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__713b2b3a._.js.map