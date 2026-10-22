(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
(()=>{"use strict";return[
"[project]/src/components/Viewport.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Viewport
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$RestaurantEngine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/RestaurantEngine.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
const toolBtn = 'h-9 w-9 cursor-pointer rounded-lg border border-line bg-card p-0 text-foreground transition-colors hover:border-primary';
function Viewport({ view, markers, onPick, onResetView }) {
    _s();
    const canvasRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const needleRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const engineRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const pickRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(onPick);
    const [spinning, setSpinning] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    pickRef.current = onPick;
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Viewport.useEffect": ()=>{
            engineRef.current?.setAutoRotate(spinning);
        }
    }["Viewport.useEffect"], [
        spinning
    ]);
    // Create / destroy the Three.js engine
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Viewport.useEffect": ()=>{
            const canvas = canvasRef.current;
            if (!canvas) return;
            const engine = new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$RestaurantEngine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RestaurantEngine"](canvas, {
                onPick: {
                    "Viewport.useEffect": (id)=>pickRef.current(id)
                }["Viewport.useEffect"],
                onAzimuth: {
                    "Viewport.useEffect": (deg)=>{
                        if (needleRef.current) needleRef.current.style.transform = `rotate(${deg}deg)`;
                    }
                }["Viewport.useEffect"]
            });
            engineRef.current = engine;
            return ({
                "Viewport.useEffect": ()=>{
                    engine.dispose();
                    engineRef.current = null;
                }
            })["Viewport.useEffect"];
        }
    }["Viewport.useEffect"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Viewport.useEffect": ()=>{
            engineRef.current?.setMarkers(markers);
        }
    }["Viewport.useEffect"], [
        markers
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Viewport.useEffect": ()=>{
            engineRef.current?.setView(view);
        }
    }["Viewport.useEffect"], [
        view
    ]);
    const toggleFullscreen = ()=>{
        if (document.fullscreenElement) void document.exitFullscreen();
        else void document.documentElement.requestFullscreen().catch(()=>{});
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "relative h-full min-h-0 w-full min-w-0 overflow-hidden rounded-2xl bg-background shadow-[0_0_40px_rgba(0,0,0,0.25)] dark:shadow-[0_0_40px_rgba(231,180,84,0.25)] max-[900px]:order-first max-[900px]:h-[65vh] max-[900px]:min-h-[420px]",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("canvas", {
                ref: canvasRef,
                className: "absolute inset-0 block h-full w-full"
            }, void 0, false, {
                fileName: "[project]/src/components/Viewport.tsx",
                lineNumber: 59,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "absolute bottom-3 right-3 flex flex gap-1.5",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: `${toolBtn} ${spinning ? '!border-primary !bg-primary !text-primary-foreground' : ''}`,
                        title: "Auto-rotate",
                        onClick: ()=>setSpinning((s)=>!s),
                        children: "⟳"
                    }, void 0, false, {
                        fileName: "[project]/src/components/Viewport.tsx",
                        lineNumber: 63,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: toolBtn,
                        title: "Fullscreen",
                        onClick: toggleFullscreen,
                        children: "⛶"
                    }, void 0, false, {
                        fileName: "[project]/src/components/Viewport.tsx",
                        lineNumber: 70,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Viewport.tsx",
                lineNumber: 61,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Viewport.tsx",
        lineNumber: 58,
        columnNumber: 5
    }, this);
}
_s(Viewport, "sh2eJaqZ6B0TqLtFwhce8rFb4rM=");
_c = Viewport;
var _c;
__turbopack_context__.k.register(_c, "Viewport");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/home/ContactForm.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ContactForm
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/clsx/dist/clsx.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ui/button.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ui/input.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
function ContactForm({ recipient }) {
    _s();
    const [errors, setErrors] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({});
    const [notice, setNotice] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    function onSubmit(event) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const name = String(data.get("name") ?? "").trim();
        const email = String(data.get("email") ?? "").trim();
        const message = String(data.get("message") ?? "").trim();
        const next = {};
        if (!name) next.name = "Please enter your name.";
        if (!EMAIL_RE.test(email)) next.email = "Please enter a valid email address.";
        if (message.length < 10) next.message = "Please write at least 10 characters.";
        setErrors(next);
        setNotice(null);
        if (Object.keys(next).length > 0) return;
        if (!EMAIL_RE.test(recipient)) {
            setNotice({
                tone: "error",
                text: "The restaurant's contact email isn't set up yet, so this message can't be sent."
            });
            return;
        }
        const subject = encodeURIComponent(`Message from ${name}`);
        const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
        window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
        setNotice({
            tone: "ok",
            text: "Opening your email app. Press send there to finish."
        });
    }
    const describedBy = (key)=>errors[key] ? `contact-${key}-error` : undefined;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
        onSubmit: onSubmit,
        noValidate: true,
        className: "grid gap-5 rounded-3xl border border-border bg-card p-6 shadow-sm sm:grid-cols-2 sm:p-8",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Field"], {
                label: "Name",
                htmlFor: "contact-name",
                error: errors.name,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                    id: "contact-name",
                    name: "name",
                    autoComplete: "name",
                    placeholder: "Your name",
                    "aria-invalid": !!errors.name,
                    "aria-describedby": describedBy("name")
                }, void 0, false, {
                    fileName: "[project]/src/components/home/ContactForm.tsx",
                    lineNumber: 50,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/home/ContactForm.tsx",
                lineNumber: 49,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Field"], {
                label: "Email",
                htmlFor: "contact-email",
                error: errors.email,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                    id: "contact-email",
                    name: "email",
                    type: "email",
                    autoComplete: "email",
                    placeholder: "you@example.com",
                    "aria-invalid": !!errors.email,
                    "aria-describedby": describedBy("email")
                }, void 0, false, {
                    fileName: "[project]/src/components/home/ContactForm.tsx",
                    lineNumber: 53,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/home/ContactForm.tsx",
                lineNumber: 52,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "sm:col-span-2",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Field"], {
                    label: "Message",
                    htmlFor: "contact-message",
                    error: errors.message,
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                        id: "contact-message",
                        name: "message",
                        rows: 5,
                        placeholder: "How can we help?",
                        "aria-invalid": !!errors.message,
                        "aria-describedby": describedBy("message"),
                        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fieldClass"], "h-auto min-h-32 py-3")
                    }, void 0, false, {
                        fileName: "[project]/src/components/home/ContactForm.tsx",
                        lineNumber: 57,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/components/home/ContactForm.tsx",
                    lineNumber: 56,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/home/ContactForm.tsx",
                lineNumber: 55,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "sm:col-span-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                        type: "submit",
                        size: "lg",
                        className: "rounded-full px-8",
                        children: "Send message"
                    }, void 0, false, {
                        fileName: "[project]/src/components/home/ContactForm.tsx",
                        lineNumber: 69,
                        columnNumber: 9
                    }, this),
                    notice && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        role: "status",
                        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])("mt-3 text-sm", notice.tone === "ok" ? "text-success" : "text-danger"),
                        children: notice.text
                    }, void 0, false, {
                        fileName: "[project]/src/components/home/ContactForm.tsx",
                        lineNumber: 71,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/home/ContactForm.tsx",
                lineNumber: 68,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/home/ContactForm.tsx",
        lineNumber: 48,
        columnNumber: 5
    }, this);
}
_s(ContactForm, "HJNjiJvfHqfY/wNovo8p5+jZJVY=");
_c = ContactForm;
var _c;
__turbopack_context__.k.register(_c, "ContactForm");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/home/DishCard.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>DishCard
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/clsx/dist/clsx.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/image-component.js [app-client] (ecmascript) <export Image as default>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$home$2d$content$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/home-content.ts [app-client] (ecmascript)");
;
;
;
;
function DishCard({ dish, tone = "card" }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])("flex h-full flex-col items-center gap-2 rounded-3xl border border-border p-6 text-center shadow-sm", tone === "soft" ? "bg-soft" : "bg-card"),
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mb-2 grid size-36 shrink-0 place-items-center rounded-full bg-border/60 shadow-lg",
                children: dish.image ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__["default"], {
                    src: dish.image,
                    alt: "",
                    width: 112,
                    height: 112,
                    className: "size-28 rounded-full object-cover"
                }, void 0, false, {
                    fileName: "[project]/src/components/home/DishCard.tsx",
                    lineNumber: 18,
                    columnNumber: 11
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    "aria-hidden": true,
                    className: "size-28 rounded-full",
                    style: {
                        backgroundColor: dish.color
                    }
                }, void 0, false, {
                    fileName: "[project]/src/components/home/DishCard.tsx",
                    lineNumber: 20,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/home/DishCard.tsx",
                lineNumber: 16,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                className: "font-serif text-xl font-semibold",
                children: dish.name
            }, void 0, false, {
                fileName: "[project]/src/components/home/DishCard.tsx",
                lineNumber: 23,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "img",
                "aria-label": `${dish.rating} out of 5 stars`,
                className: "tracking-widest text-accent",
                children: [
                    "★".repeat(dish.rating),
                    "☆".repeat(5 - dish.rating)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/home/DishCard.tsx",
                lineNumber: 24,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-sm text-muted-foreground",
                children: dish.description
            }, void 0, false, {
                fileName: "[project]/src/components/home/DishCard.tsx",
                lineNumber: 28,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "mt-auto pt-3 font-serif text-2xl font-semibold",
                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$home$2d$content$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPrice"])(dish.price)
            }, void 0, false, {
                fileName: "[project]/src/components/home/DishCard.tsx",
                lineNumber: 29,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/home/DishCard.tsx",
        lineNumber: 10,
        columnNumber: 5
    }, this);
}
_c = DishCard;
var _c;
__turbopack_context__.k.register(_c, "DishCard");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/home/MenuTabs.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>MenuTabs
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/clsx/dist/clsx.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$home$2f$DishCard$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/home/DishCard.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
function MenuTabs({ items, categories }) {
    _s();
    const [active, setActive] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(categories[0]);
    const visible = items.filter((item)=>item.category === active);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                role: "group",
                "aria-label": "Menu categories",
                className: "mb-8 flex flex-wrap justify-center gap-2",
                children: categories.map((category)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        "aria-pressed": category === active,
                        onClick: ()=>setActive(category),
                        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])("h-10 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent", category === active ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-soft"),
                        children: category
                    }, category, false, {
                        fileName: "[project]/src/components/home/MenuTabs.tsx",
                        lineNumber: 17,
                        columnNumber: 11
                    }, this))
            }, void 0, false, {
                fileName: "[project]/src/components/home/MenuTabs.tsx",
                lineNumber: 15,
                columnNumber: 7
            }, this),
            visible.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-center text-muted-foreground",
                children: "Nothing in this category yet."
            }, void 0, false, {
                fileName: "[project]/src/components/home/MenuTabs.tsx",
                lineNumber: 33,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                className: "flex flex-wrap justify-center gap-5",
                children: visible.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        className: "w-full sm:w-64",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$home$2f$DishCard$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                            dish: item
                        }, void 0, false, {
                            fileName: "[project]/src/components/home/MenuTabs.tsx",
                            lineNumber: 38,
                            columnNumber: 15
                        }, this)
                    }, item.id, false, {
                        fileName: "[project]/src/components/home/MenuTabs.tsx",
                        lineNumber: 37,
                        columnNumber: 13
                    }, this))
            }, void 0, false, {
                fileName: "[project]/src/components/home/MenuTabs.tsx",
                lineNumber: 35,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/home/MenuTabs.tsx",
        lineNumber: 14,
        columnNumber: 5
    }, this);
}
_s(MenuTabs, "HCpcJ6hn28hKSPGFJMFTX9w27Oo=");
_c = MenuTabs;
var _c;
__turbopack_context__.k.register(_c, "MenuTabs");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/home/RestaurantSection.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>RestaurantSection
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/threeLib/tables.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Viewport$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Viewport.tsx [app-client] (ecmascript)");
'use client';
;
;
;
// Show every table as "available". Change the states to match your data.
const markers = Object.fromEntries(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TABLES"].map((t)=>[
        t.id,
        'available'
    ]));
function RestaurantSection() {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mb-8 text-center",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        className: "text-3xl font-semibold tracking-tight sm:text-4xl",
                        children: "Explore Our Restaurant"
                    }, void 0, false, {
                        fileName: "[project]/src/components/home/RestaurantSection.tsx",
                        lineNumber: 16,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-3 text-base opacity-70",
                        children: "Drag to look around, scroll to zoom, and click a table to see it."
                    }, void 0, false, {
                        fileName: "[project]/src/components/home/RestaurantSection.tsx",
                        lineNumber: 19,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/home/RestaurantSection.tsx",
                lineNumber: 15,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "h-[70vh] min-h-[520px] w-full overflow-hidden shadow-xl bg-black",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Viewport$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                    view: "3d",
                    markers: markers,
                    onPick: (id)=>console.log('table clicked:', id),
                    onResetView: ()=>{}
                }, void 0, false, {
                    fileName: "[project]/src/components/home/RestaurantSection.tsx",
                    lineNumber: 26,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/home/RestaurantSection.tsx",
                lineNumber: 25,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/home/RestaurantSection.tsx",
        lineNumber: 14,
        columnNumber: 5
    }, this);
}
_c = RestaurantSection;
var _c;
__turbopack_context__.k.register(_c, "RestaurantSection");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/ui/button.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Button",
    ()=>Button,
    "buttonVariants",
    ()=>buttonVariants
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/clsx/dist/clsx.mjs [app-client] (ecmascript)");
;
;
function buttonVariants({ variant = "primary", size = "md", full = false } = {}) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])("inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50", size === "lg" && "h-12 px-6 text-base", size === "md" && "h-10 px-4 text-sm", size === "sm" && "h-9 px-3 text-sm", full && "w-full", variant === "primary" && "bg-primary text-primary-foreground hover:opacity-90", variant === "outline" && "border border-border text-foreground hover:bg-soft", variant === "danger" && "bg-danger text-on-status hover:opacity-90");
}
function Button({ variant, size, full, className, type = "button", ...props }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
        type: type,
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(buttonVariants({
            variant,
            size,
            full
        }), className),
        ...props
    }, void 0, false, {
        fileName: "[project]/src/components/ui/button.tsx",
        lineNumber: 27,
        columnNumber: 10
    }, this);
}
_c = Button;
var _c;
__turbopack_context__.k.register(_c, "Button");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/ui/input.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Field",
    ()=>Field,
    "Input",
    ()=>Input,
    "Select",
    ()=>Select,
    "fieldClass",
    ()=>fieldClass
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/clsx/dist/clsx.mjs [app-client] (ecmascript)");
;
;
const fieldClass = "h-12 w-full rounded-xl border border-border bg-background px-3 text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent";
function Field({ label, htmlFor, error, children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "space-y-1.5",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                htmlFor: htmlFor,
                className: "block text-sm text-muted-foreground",
                children: label
            }, void 0, false, {
                fileName: "[project]/src/components/ui/input.tsx",
                lineNumber: 10,
                columnNumber: 7
            }, this),
            children,
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                id: `${htmlFor}-error`,
                className: "text-sm text-danger",
                children: error
            }, void 0, false, {
                fileName: "[project]/src/components/ui/input.tsx",
                lineNumber: 12,
                columnNumber: 17
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/ui/input.tsx",
        lineNumber: 9,
        columnNumber: 5
    }, this);
}
_c = Field;
function Input({ className, ...props }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(fieldClass, className),
        ...props
    }, void 0, false, {
        fileName: "[project]/src/components/ui/input.tsx",
        lineNumber: 18,
        columnNumber: 10
    }, this);
}
_c1 = Input;
function Select({ className, ...props }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(fieldClass, className),
        ...props
    }, void 0, false, {
        fileName: "[project]/src/components/ui/input.tsx",
        lineNumber: 22,
        columnNumber: 10
    }, this);
}
_c2 = Select;
var _c, _c1, _c2;
__turbopack_context__.k.register(_c, "Field");
__turbopack_context__.k.register(_c1, "Input");
__turbopack_context__.k.register(_c2, "Select");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/home-content.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "BREAKFAST_HOURS",
    ()=>BREAKFAST_HOURS,
    "BREAKFAST_ITEMS",
    ()=>BREAKFAST_ITEMS,
    "CHEFS",
    ()=>CHEFS,
    "CONTACT",
    ()=>CONTACT,
    "MENU_CATEGORIES",
    ()=>MENU_CATEGORIES,
    "MENU_ITEMS",
    ()=>MENU_ITEMS,
    "REVIEWS",
    ()=>REVIEWS,
    "formatPrice",
    ()=>formatPrice
]);
const BREAKFAST_HOURS = "Served daily 7:00 AM – 11:00 AM";
const BREAKFAST_ITEMS = [
    {
        id: "b1",
        name: "Sunrise Plate",
        description: "Two eggs your way, toasted sourdough and roasted tomato.",
        price: 12,
        rating: 5,
        color: "#f1c244"
    },
    {
        id: "b2",
        name: "Pancake Stack",
        description: "Fluffy pancakes with honey butter and seasonal fruit.",
        price: 10,
        rating: 4,
        color: "#d9a05b"
    },
    {
        id: "b3",
        name: "Avocado Toast",
        description: "Smashed avocado, chili flakes and a poached egg on rye.",
        price: 11,
        rating: 5,
        color: "#8db35a"
    },
    {
        id: "b4",
        name: "Coffee and Pastry",
        description: "Fresh brewed coffee with a warm butter croissant.",
        price: 7,
        rating: 4,
        color: "#7a4a26",
        image: "/dishes/coffee.jpg"
    }
];
const MENU_CATEGORIES = [
    "Starters",
    "Mains",
    "Desserts",
    "Drinks"
];
const MENU_ITEMS = [
    {
        id: "m1",
        category: "Starters",
        name: "Rosemary Focaccia",
        description: "Baked with tomato, olives and rosemary, finished with olive oil.",
        price: 7,
        rating: 5,
        color: "#e9c46a",
        image: "/dishes/focaccia.jpg"
    },
    {
        id: "m2",
        category: "Starters",
        name: "Prosciutto",
        description: "Thin-sliced cured ham served with green olives.",
        price: 12,
        rating: 4,
        color: "#e5989b",
        image: "/dishes/prosciutto.jpg"
    },
    {
        id: "m3",
        category: "Starters",
        name: "Arancini",
        description: "Crisp rice balls in tomato sauce with shaved parmesan.",
        price: 9,
        rating: 5,
        color: "#e08a3c",
        image: "/dishes/arancini.jpg"
    },
    {
        id: "m4",
        category: "Starters",
        name: "Ribollita",
        description: "Tuscan white bean and greens soup with toasted bread.",
        price: 8,
        rating: 4,
        color: "#a8b66a",
        image: "/dishes/ribollita.jpg"
    },
    {
        id: "m5",
        category: "Starters",
        name: "Crispy Calamari",
        description: "Lightly fried, with a golden saffron dip.",
        price: 11,
        rating: 4,
        color: "#e9c46a",
        image: "/dishes/crispy-calamari.jpg"
    },
    {
        id: "m6",
        category: "Starters",
        name: "Garden Salad",
        description: "Seasonal greens, herbs and a citrus dressing.",
        price: 9,
        rating: 5,
        color: "#7ba84a",
        image: "/dishes/garden-salad.jpg"
    },
    {
        id: "m7",
        category: "Mains",
        name: "Spaghetti Carbonara",
        description: "Crisp pancetta, egg, pecorino and black pepper.",
        price: 17,
        rating: 5,
        color: "#e9c46a",
        image: "/dishes/carbonara.jpg"
    },
    {
        id: "m8",
        category: "Mains",
        name: "Lasagne",
        description: "Layers of fresh pasta, slow-cooked ragù and béchamel.",
        price: 19,
        rating: 5,
        color: "#d8532f",
        image: "/dishes/lasagne.jpg"
    },
    {
        id: "m9",
        category: "Mains",
        name: "Mushroom Risotto",
        description: "Creamy rice with roasted mushrooms and fresh basil.",
        price: 18,
        rating: 4,
        color: "#8c6a4a",
        image: "/dishes/mushroom-risotto.jpg"
    },
    {
        id: "m10",
        category: "Mains",
        name: "Bottarga Pasta",
        description: "Spaghetti with fresh tomato, parsley and seafood.",
        price: 24,
        rating: 5,
        color: "#e5784a",
        image: "/dishes/bottarga-pasta.jpg"
    },
    {
        id: "m11",
        category: "Mains",
        name: "Roast Chicken",
        description: "Whole roasted chicken with thyme and pan juices.",
        price: 22,
        rating: 5,
        color: "#e8872e",
        image: "/dishes/roast-chicken.jpg"
    },
    {
        id: "m12",
        category: "Mains",
        name: "Grilled Salmon",
        description: "Charred salmon, roasted vegetables and herb butter.",
        price: 26,
        rating: 5,
        color: "#e5784a",
        image: "/dishes/grilled-salmon.jpg"
    },
    {
        id: "m13",
        category: "Desserts",
        name: "Honey Cake",
        description: "Layered sponge with whipped cream and toasted nuts.",
        price: 9,
        rating: 5,
        color: "#d9a05b",
        image: "/dishes/honey-cake.jpg"
    },
    {
        id: "m14",
        category: "Desserts",
        name: "Chocolate Pot",
        description: "Dark chocolate cream with sea salt.",
        price: 8,
        rating: 4,
        color: "#5c3a21",
        image: "/dishes/chocolate-pot.jpg"
    },
    {
        id: "m15",
        category: "Drinks",
        name: "Fresh Lemonade",
        description: "Pressed lemon, mint and a little honey.",
        price: 5,
        rating: 4,
        color: "#f2dd6e",
        image: "/dishes/fresh-lemonade.jpg"
    },
    {
        id: "m16",
        category: "Drinks",
        name: "Spiced Tea",
        description: "House blend with cardamom and cinnamon.",
        price: 4,
        rating: 5,
        color: "#a8643a",
        image: "/dishes/spiced-tea.jpg"
    },
    {
        id: "m17",
        category: "Drinks",
        name: "Macchiato",
        description: "Espresso marked with a spoon of milk foam.",
        price: 4,
        rating: 5,
        color: "#7a4a26",
        image: "/dishes/macchiato.jpg"
    }
];
const CHEFS = [
    {
        id: "c1",
        name: "Marco Rossi",
        role: "Head Chef",
        bio: "Trained in Rome and Florence, Marco is known for his slow-braised lamb with saffron and rosemary.",
        image: "/chefs/headchef.jpg"
    },
    {
        id: "c2",
        name: "Francesca Bianchi",
        role: "Pastry Chef",
        bio: "A pastry specialist with 10 years of experience, Francesca's signature is a warm honey-almond tart with vanilla cream.",
        image: "/chefs/chef-2.jpg"
    },
    {
        id: "c3",
        name: "Giulia Conti",
        role: "Grill Chef",
        bio: "Giulia grew up cooking over open fire, and her charcoal-grilled ribeye with herb butter is the dish guests ask for by name.",
        image: "/chefs/chef-3.jpg"
    }
];
const REVIEWS = [
    {
        id: "r1",
        rating: 5,
        author: "Emily Carter",
        quote: "Every dish tasted fresh and carefully made, and the warm lighting made the whole evening feel special. We stayed for hours."
    },
    {
        id: "r2",
        rating: 5,
        author: "Michael Thompson",
        quote: "The staff were attentive without being pushy, and our table was ready the minute we arrived. Easily the best service we've had in months."
    },
    {
        id: "r3",
        rating: 4,
        author: "Jason Miller",
        quote: "The braised lamb was tender and full of flavor, and I'm already planning to come back for it. Dessert was a lovely finish too."
    }
];
const CONTACT = {
    address: "Av. Álvaro Obregón 123, Col. Roma Norte, 06700 Ciudad de México, CDMX, México",
    phone: "+52 55 5555 0123",
    email: "reservations@saffrontable.mx",
    hours: "Mon–Thu 1:00 PM – 10:00 PM · Fri–Sun 1:00 PM – 11:30 PM"
};
const priceFormat = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
});
const formatPrice = (value)=>priceFormat.format(value);
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/threeLib/room.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ROOM",
    ()=>ROOM
]);
/**
 * Restaurant floor size. Change these four numbers to resize the room.
 * The bar and the left window are at the left, so the room grows/shrinks to the right.
 */ const minX = -10; // left window
const maxX = 6; // right wall (was 10)
const minZ = -7; // back wall (bar side)
const maxZ = 7; // front wall (entrance)
const ROOM = {
    minX,
    maxX,
    minZ,
    maxZ,
    width: maxX - minX,
    depth: maxZ - minZ,
    cx: (minX + maxX) / 2,
    cz: (minZ + maxZ) / 2
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/threeLib/seats.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "seatPositions",
    ()=>seatPositions
]);
const CHAIR_GAP = 0.42; // distance from table edge to chair centre
const CHAIR_SPACING = 0.7; // distance between chairs on the same side
/** Evenly spaced offsets centred on 0, e.g. n=2 -> [-0.35, 0.35] */ const spread = (n)=>Array.from({
        length: n
    }, (_, i)=>(i - (n - 1) / 2) * CHAIR_SPACING);
function seatPositions(t) {
    const out = [];
    if (t.shape === 'round') {
        const radius = t.r + CHAIR_GAP;
        const offset = t.cap === 3 || t.cap === 2 ? Math.PI / 2 : 0;
        for(let i = 0; i < t.cap; i++){
            const a = i * Math.PI * 2 / t.cap + offset;
            out.push([
                Math.sin(a) * radius,
                Math.cos(a) * radius,
                a + Math.PI
            ]);
        }
        return out;
    }
    // Normal rectangular tables: chairs on the two long sides, facing each other.
    const front = Math.ceil(t.cap / 2);
    const back = t.cap - front;
    spread(front).forEach((x)=>out.push([
            x,
            t.d / 2 + CHAIR_GAP,
            Math.PI
        ]));
    spread(back).forEach((x)=>out.push([
            x,
            -t.d / 2 - CHAIR_GAP,
            0
        ]));
    return out;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/threeLib/tables.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GUEST_OPTIONS",
    ()=>GUEST_OPTIONS,
    "STATUS_COLORS",
    ()=>STATUS_COLORS,
    "STATUS_LABEL",
    ()=>STATUS_LABEL,
    "TABLES",
    ()=>TABLES,
    "TIME_SLOTS",
    ()=>TIME_SLOTS,
    "hex",
    ()=>hex
]);
const TABLES = [
    // 1st column – left window
    {
        id: 1,
        type: 'Table for 2',
        shape: 'rect',
        w: 0.9,
        d: 0.9,
        cap: 2,
        x: -9,
        z: -2.5,
        loc: 'Left window'
    },
    {
        id: 2,
        type: 'Table for 2',
        shape: 'rect',
        w: 0.9,
        d: 0.9,
        cap: 2,
        x: -9,
        z: 0.2,
        loc: 'Left window'
    },
    {
        id: 3,
        type: 'Table for 2',
        shape: 'rect',
        w: 0.9,
        d: 0.9,
        cap: 2,
        x: -9,
        z: 2.8,
        loc: 'Left window'
    },
    {
        id: 4,
        type: 'Table for 4',
        shape: 'rect',
        w: 1.5,
        d: 0.9,
        cap: 4,
        x: -9,
        z: 5.5,
        loc: 'Left window'
    },
    // 2nd column
    {
        id: 5,
        type: 'Table for 4',
        shape: 'rect',
        w: 1.5,
        d: 0.9,
        cap: 4,
        x: -6.5,
        z: -2,
        loc: 'Bar side'
    },
    {
        id: 6,
        type: 'Table for 4',
        shape: 'rect',
        w: 1.5,
        d: 0.9,
        cap: 4,
        x: -6.5,
        z: 1,
        loc: 'Center left'
    },
    // 3rd column
    {
        id: 7,
        type: 'Table for 2',
        shape: 'rect',
        w: 0.9,
        d: 0.9,
        cap: 2,
        x: -4.3,
        z: -2,
        loc: 'Center left'
    },
    {
        id: 8,
        type: 'Table for 2',
        shape: 'rect',
        w: 0.9,
        d: 0.9,
        cap: 2,
        x: -4.3,
        z: 1.2,
        loc: 'Center left'
    },
    // 4th column – center dining area
    {
        id: 9,
        type: 'Table for 4',
        shape: 'rect',
        w: 1.5,
        d: 0.9,
        cap: 4,
        x: -2,
        z: -2,
        loc: 'Back wall'
    },
    {
        id: 10,
        type: 'Table for 4',
        shape: 'rect',
        w: 1.5,
        d: 0.9,
        cap: 4,
        x: -2,
        z: 1,
        loc: 'Center'
    },
    // 5th column
    {
        id: 11,
        type: 'Table for 2',
        shape: 'rect',
        w: 0.9,
        d: 0.9,
        cap: 2,
        x: 1.5,
        z: -2,
        loc: 'Center right'
    },
    {
        id: 12,
        type: 'Table for 2',
        shape: 'rect',
        w: 0.9,
        d: 0.9,
        cap: 2,
        x: 1.5,
        z: 1,
        loc: 'Center right'
    },
    // Last column – family / group dining (round)
    {
        id: 13,
        type: 'Family | Group',
        shape: 'round',
        r: 0.7,
        cap: 6,
        x: 4,
        z: -3.2,
        loc: 'Right side'
    },
    {
        id: 14,
        type: 'Family | Group',
        shape: 'round',
        r: 0.6,
        cap: 5,
        x: 4,
        z: 0,
        loc: 'Right side'
    },
    {
        id: 15,
        type: 'Family | Group',
        shape: 'round',
        r: 0.7,
        cap: 6,
        x: 4,
        z: 4,
        loc: 'Entrance right'
    },
    // Outside
    {
        id: 16,
        type: 'Family | Group',
        shape: 'rect',
        w: 1.5,
        d: 0.9,
        cap: 4,
        x: -9,
        z: 8.5,
        loc: 'Entrance right',
        rot: 90
    },
    {
        id: 17,
        type: 'Family | Group',
        shape: 'rect',
        w: 1.5,
        d: 0.9,
        cap: 4,
        x: -7,
        z: 8.5,
        loc: 'Entrance right',
        rot: 90
    },
    {
        id: 18,
        type: 'Family | Group',
        shape: 'rect',
        w: 1.5,
        d: 0.9,
        cap: 4,
        x: -5,
        z: 8.5,
        loc: 'Entrance right',
        rot: 90
    },
    {
        id: 19,
        type: 'Family | Group',
        shape: 'rect',
        w: 1.5,
        d: 0.9,
        cap: 4,
        x: -3,
        z: 8.5,
        loc: 'Entrance right',
        rot: 90
    },
    {
        id: 20,
        type: 'Family | Group',
        shape: 'rect',
        w: 1.5,
        d: 0.9,
        cap: 4,
        x: 5,
        z: 8.5,
        loc: 'Entrance right',
        rot: 90
    },
    {
        id: 21,
        type: 'Family | Group',
        shape: 'rect',
        w: 1.5,
        d: 0.9,
        cap: 4,
        x: 3,
        z: 8.5,
        loc: 'Entrance right',
        rot: 90
    },
    // Around mirror
    {
        id: 22,
        type: 'Table for 4',
        shape: 'rect',
        w: 1.5,
        d: 0.9,
        cap: 4,
        x: -5.5,
        z: 5.5,
        loc: 'Entrance left',
        rot: 90
    },
    {
        id: 23,
        type: 'Table for 4',
        shape: 'rect',
        w: 1.5,
        d: 0.9,
        cap: 4,
        x: -2.5,
        z: 5.5,
        loc: 'Entrance left',
        rot: 90
    }
];
const STATUS_COLORS = {
    available: 0x2ecc71,
    selected: 0x3b82f6,
    reserved: 0xe5484d,
    occupied: 0x1b1d22,
    too_small: 0x8a8f98
};
const hex = (n)=>'#' + n.toString(16).padStart(6, '0');
const STATUS_LABEL = {
    available: 'Available',
    selected: 'Selected',
    reserved: 'Reserved',
    occupied: 'Occupied',
    too_small: 'Too small'
};
const TIME_SLOTS = (()=>{
    const out = [];
    for(let h = 12; h <= 21; h++){
        for (const m of [
            '00',
            '30'
        ]){
            if (h < 21 || m === '00') out.push(`${h}:${m}`);
        }
    }
    return out;
})();
const GUEST_OPTIONS = [
    1,
    2,
    3,
    4,
    5,
    6
]; // largest tables seat 6
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/three/RestaurantEngine.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "RestaurantEngine",
    ()=>RestaurantEngine
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.module.js [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$controls$2f$OrbitControls$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/examples/jsm/controls/OrbitControls.js [app-client] (ecmascript)");
// [ROOM CHANGE 1] new import
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/threeLib/room.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/threeLib/tables.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/environments/index.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$furniture$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/furniture.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/materials.ts [app-client] (ecmascript)");
;
;
;
;
;
;
;
// [ROOM CHANGE 2] camera positions follow the room centre (ROOM.cx)
const HOME = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].cx + 13, 14, 15);
const PLAN = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].cx, 26, 0.01);
class RestaurantEngine {
    canvas;
    callbacks;
    renderer;
    scene;
    camera;
    controls;
    tables;
    raycaster;
    pointer;
    goal;
    down;
    frame;
    resizeObserver;
    constructor(canvas, callbacks){
        this.canvas = canvas;
        this.callbacks = callbacks;
        this.scene = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Scene"]();
        this.camera = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PerspectiveCamera"](38, 1, 0.1, 200);
        this.tables = new Map();
        this.raycaster = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Raycaster"]();
        this.pointer = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector2"]();
        this.goal = null;
        this.down = null;
        this.frame = 0;
        // ---------- Internals ----------
        this.resize = ()=>{
            const el = this.canvas.parentElement ?? this.canvas;
            const { width, height } = el.getBoundingClientRect();
            if (!width || !height) return;
            this.renderer.setSize(width, height, false);
            this.camera.aspect = width / height;
            this.camera.updateProjectionMatrix();
        };
        this.onPointerDown = (e)=>{
            this.down = [
                e.clientX,
                e.clientY
            ];
        };
        this.onPointerUp = (e)=>{
            if (!this.down) return;
            const [dx, dy] = this.down;
            this.down = null;
            if (Math.hypot(e.clientX - dx, e.clientY - dy) > 5) return; // it was a drag, not a click
            const r = this.canvas.getBoundingClientRect();
            this.pointer.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
            this.raycaster.setFromCamera(this.pointer, this.camera);
            const groups = [
                ...this.tables.values()
            ].map((t)=>t.group);
            const hit = this.raycaster.intersectObjects(groups, true).find((h)=>h.object.userData.tid !== undefined);
            this.callbacks.onPick(hit ? hit.object.userData.tid : null);
        };
        this.loop = ()=>{
            this.frame = requestAnimationFrame(this.loop);
            if (this.goal) {
                this.camera.position.lerp(this.goal, 0.08);
                if (this.camera.position.distanceTo(this.goal) < 0.05) this.goal = null;
            }
            this.controls.update();
            this.callbacks.onAzimuth(-this.controls.getAzimuthalAngle() * 180 / Math.PI + 180);
            this.renderer.render(this.scene, this.camera);
        };
        // Keep colours identical to the original page (no linear colour conversion).
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ColorManagement"].enabled = false;
        this.renderer = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["WebGLRenderer"]({
            canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PCFSoftShadowMap"];
        this.renderer.outputColorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
        this.renderer.toneMapping = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ACESFilmicToneMapping"];
        this.renderer.toneMappingExposure = 1.0;
        // this.scene.background = new THREE.Color(0x000000);
        this.scene.background = null;
        this.renderer.setClearColor(0x000000, 0);
        this.camera.position.copy(HOME);
        this.controls = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$controls$2f$OrbitControls$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["OrbitControls"](this.camera, canvas);
        this.controls.enableDamping = false;
        // [ROOM CHANGE 3] orbit around the room centre (was 0, 0, 0)
        this.controls.target.set(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].cx, 0, 0);
        this.controls.maxPolarAngle = 1.5;
        this.controls.minDistance = 8;
        this.controls.maxDistance = 45;
        this.addLights();
        const M = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMaterials"])();
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildEnvironment"])(this.scene, M);
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TABLES"].forEach((t)=>this.tables.set(t.id, (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$furniture$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildTable"])(t, M, this.scene)));
        canvas.addEventListener('pointerdown', this.onPointerDown);
        canvas.addEventListener('pointerup', this.onPointerUp);
        this.resizeObserver = new ResizeObserver(this.resize);
        this.resizeObserver.observe(canvas.parentElement ?? canvas);
        this.resize();
        this.loop();
    }
    addLights() {
        // Intensities are multiplied by PI to reproduce the legacy light model of the original page.
        this.scene.add(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["HemisphereLight"](0xffffff, 0xb8b8b0, 1.0 * Math.PI));
        const sun = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DirectionalLight"](0xffffff, 2.0 * Math.PI);
        sun.position.set(-12, 18, 10);
        sun.castShadow = true;
        sun.shadow.mapSize.set(2048, 2048);
        Object.assign(sun.shadow.camera, {
            left: -16,
            right: 16,
            top: 16,
            bottom: -16,
            near: 1,
            far: 50
        });
        sun.shadow.bias = -0.0004;
        this.scene.add(sun);
    }
    // ---------- Public API ----------
    /** Spin the camera around the room centre by `deg` degrees (+ = clockwise from above). */ rotateBy(deg) {
        this.goal = null; // cancel any camera animation in progress
        const offset = this.camera.position.clone().sub(this.controls.target);
        offset.applyAxisAngle(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](0, 1, 0), -deg * Math.PI / 180);
        this.camera.position.copy(this.controls.target).add(offset);
    }
    setAutoRotate(on) {
        this.controls.autoRotate = on;
        this.controls.autoRotateSpeed = 1.5; // higher = faster
    }
    setMarkers(states) {
        this.tables.forEach((t, id)=>{
            const state = states[id];
            if (state) t.marker.draw(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["STATUS_COLORS"][state], __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["STATUS_LABEL"][state]);
        });
    }
    setView(mode) {
        const plan = mode === 'plan';
        this.goal = plan ? PLAN.clone() : HOME.clone();
        this.controls.enableRotate = !plan;
    }
    zoom(direction) {
        this.camera.position.lerp(this.controls.target, 0.18 * direction);
    }
    reset() {
        this.controls.target.set(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].cx, 0, 0);
        this.setView('3d');
    }
    dispose() {
        cancelAnimationFrame(this.frame);
        this.resizeObserver.disconnect();
        this.canvas.removeEventListener('pointerdown', this.onPointerDown);
        this.canvas.removeEventListener('pointerup', this.onPointerUp);
        this.controls.dispose();
        this.scene.traverse((o)=>{
            const m = o;
            m.geometry?.dispose();
            const mats = Array.isArray(m.material) ? m.material : m.material ? [
                m.material
            ] : [];
            mats.forEach((mt)=>{
                mt.map?.dispose();
                mt.dispose();
            });
        });
        this.renderer.dispose();
    }
    resize;
    onPointerDown;
    onPointerUp;
    loop;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/three/builders.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "makeBuilders",
    ()=>makeBuilders
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
;
function makeBuilders(root) {
    const box = (w, h, d, m, x, y, z, parent)=>{
        const o = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["BoxGeometry"](w, h, d), m);
        o.position.set(x, y, z);
        o.castShadow = o.receiveShadow = true;
        (parent ?? root).add(o);
        return o;
    };
    const cyl = (rt, rb, h, m, x, y, z, parent, seg = 24)=>{
        const o = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CylinderGeometry"](rt, rb, h, seg), m);
        o.position.set(x, y, z);
        o.castShadow = o.receiveShadow = true;
        (parent ?? root).add(o);
        return o;
    };
    return {
        box,
        cyl
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/three/canvas.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "makeCanvas",
    ()=>makeCanvas
]);
function makeCanvas(w, h = w) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas is not supported in this browser');
    return {
        canvas,
        ctx
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/three/environments/entrance.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildEntrance",
    ()=>buildEntrance
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/threeLib/room.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/builders.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/materials.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/canvas.ts [app-client] (ecmascript)");
;
;
;
;
;
function buildEntrance(root, M) {
    const { box, cyl } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeBuilders"])(root);
    // ---------- Entrance configuration ----------
    const DOOR_X = 0;
    const DOOR_W = 3;
    const DOOR_Z = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].maxZ;
    const DOOR_H = 2.6;
    // 0 = closed, approximately 0.6 = slightly open
    const DOOR_OPEN = 0;
    // ---------- Door header ----------
    box(DOOR_W + 0.1, 0.12, 0.2, M.metal, DOOR_X, DOOR_H + 0.06, DOOR_Z);
    // ---------- Door threshold ----------
    box(DOOR_W, 0.04, 0.3, M.dark, DOOR_X, 0.02, DOOR_Z);
    // ---------- Transom glass above the doors ----------
    const trBottom = DOOR_H + 0.12;
    const trTop = 3.35;
    const transom = box(DOOR_W, trTop - trBottom, 0.03, M.glass, DOOR_X, (trBottom + trTop) / 2, DOOR_Z);
    transom.castShadow = false;
    // ---------- Individual door leaves ----------
    const LEAF_W = DOOR_W / 2 - 0.04;
    const makeLeaf = (dir)=>{
        const leaf = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
        leaf.position.set(DOOR_X - dir * (DOOR_W / 2 - 0.02), 0, DOOR_Z);
        leaf.rotation.y = -dir * DOOR_OPEN;
        const cx = dir * (LEAF_W / 2);
        // Top metal rail
        box(LEAF_W, 0.08, 0.06, M.metal, cx, DOOR_H - 0.04, 0, leaf);
        // Brass kick plate
        box(LEAF_W, 0.22, 0.06, M.brass, cx, 0.11, 0, leaf);
        // Hinge-side metal stile
        box(0.07, DOOR_H, 0.06, M.metal, dir * 0.035, DOOR_H / 2, 0, leaf);
        // Handle-side metal stile
        box(0.07, DOOR_H, 0.06, M.metal, dir * (LEAF_W - 0.035), DOOR_H / 2, 0, leaf);
        // Main glass panel
        const glass = box(LEAF_W - 0.14, DOOR_H - 0.3, 0.02, M.glass, cx, (DOOR_H + 0.14) / 2, 0, leaf);
        glass.castShadow = false;
        // ---------- Brass pull handles ----------
        const hx = dir * (LEAF_W - 0.13);
        // Outside handle
        cyl(0.018, 0.018, 0.8, M.brass, hx, 1.05, 0.1, leaf, 12);
        // Inside handle
        cyl(0.018, 0.018, 0.8, M.brass, hx, 1.05, -0.1, leaf, 12);
        // Handle mounting brackets
        for (const y of [
            0.75,
            1.35
        ]){
            box(0.025, 0.025, 0.2, M.brass, hx, y, 0, leaf);
        }
        // ---------- Hinges ----------
        for (const y of [
            0.4,
            1.3,
            2.2
        ]){
            cyl(0.022, 0.022, 0.12, M.metal, 0, y, 0, leaf, 10);
        }
        root.add(leaf);
    };
    // Create left and right doors
    makeLeaf(1);
    makeLeaf(-1);
    // ---------- OPEN sign ----------
    {
        const { canvas, ctx: s } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeCanvas"])(256, 96);
        s.fillStyle = '#16181b';
        s.fillRect(0, 0, 256, 96);
        s.strokeStyle = '#b08d4a';
        s.lineWidth = 4;
        s.strokeRect(4, 4, 248, 88);
        s.fillStyle = '#f1e6d4';
        s.font = 'bold 46px Georgia, serif';
        s.textAlign = 'center';
        s.textBaseline = 'middle';
        s.fillText('OPEN', 128, 50);
        const tex = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](canvas);
        tex.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
        const sign = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](0.4, 0.15), new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
            map: tex
        }));
        sign.position.set(DOOR_X - 0.75, 1.55, DOOR_Z + 0.04);
        root.add(sign);
    }
    // ---------- Entrance mats ----------
    const matMaterial = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x5a3a2a, {
        roughness: 1
    });
    // Outside mat
    box(1.8, 0.04, 1, matMaterial, DOOR_X, 0.03, DOOR_Z + 0.9);
    // Inside mat
    box(1.8, 0.04, 1, matMaterial, DOOR_X, 0.03, DOOR_Z - 0.6);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/three/environments/featureWall.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildFeatureWall",
    ()=>buildFeatureWall
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/threeLib/room.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/builders.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/canvas.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/materials.ts [app-client] (ecmascript)");
;
;
;
;
;
/**
 * Feature wall on the RIGHT wall of the dining room, inspired by the reference photo:
 * walnut slat fins, cream plaster bays, framed art, quote boards, wall sconces,
 * a lit wood wainscot and a centre wall logo.
 *
 * Change the numbers in CONFIG to move it or resize the bays.
 */ // ---------- CONFIG ----------
const Z_START = -4.6; // start of the feature wall (the restroom occupies z < -5.2)
const Z_END = 6.8; // end of the feature wall (toward the entrance)
const FIN_W = 0.4; // width of each slatted fin
const WALL_TOP = 3.3; // top of the panelling
const WAINSCOT_H = 1.0; // height of the lower wood panelling
const FRAME_Y = 1.95; // vertical centre of the frames
const BAYS = [
    {
        w: 1.6,
        kind: 'art1'
    },
    {
        w: 1.6,
        kind: 'quote1'
    },
    {
        w: 2.6,
        kind: 'logo'
    },
    {
        w: 1.6,
        kind: 'art2'
    },
    {
        w: 1.6,
        kind: 'quote2'
    }
];
// ---------- canvas art ----------
const SCRIPT = '"Segoe Script", "Brush Script MT", "Lucida Handwriting", cursive';
const SERIF = '"Playfair Display", Georgia, "Times New Roman", serif';
function basicMap(canvas, transparent = false, tint = 0xffffff) {
    const t = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](canvas);
    t.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
    t.anisotropy = 8;
    return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        map: t,
        transparent,
        color: tint
    });
}
/** Dark wood table with bowls / produce, painted procedurally. */ function makeArt(kind) {
    const W = 512;
    const H = 760;
    const { canvas, ctx } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeCanvas"])(W, H);
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#2b1a10');
    bg.addColorStop(1, '#140c07');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    // wood planks
    for(let i = 0; i < 14; i++){
        ctx.fillStyle = `rgba(0,0,0,${0.12 + Math.random() * 0.15})`;
        ctx.fillRect(0, i * (H / 14), W, 2);
    }
    const dot = (x, y, r, c)=>{
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    };
    const bowl = (x, y, r, cols)=>{
        dot(x, y, r + 8, '#1b1109');
        dot(x, y, r + 3, '#6b4a2b');
        dot(x, y, r, '#2a190c');
        for(let i = 0; i < r * 3; i++){
            const a = Math.random() * Math.PI * 2;
            const d = Math.sqrt(Math.random()) * (r - 4);
            dot(x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + Math.random() * 3, cols[Math.random() * cols.length | 0]);
        }
    };
    const leaf = (x, y, s, rot)=>{
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillStyle = '#4a7a3a';
        ctx.beginPath();
        ctx.ellipse(0, 0, s, s * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };
    if (kind === 'spices') {
        bowl(150, 200, 70, [
            '#d6401c',
            '#e8742a',
            '#a3200f'
        ]);
        bowl(360, 150, 50, [
            '#e5a02a',
            '#c47a14'
        ]);
        bowl(130, 420, 75, [
            '#b3180f',
            '#d6401c',
            '#7d0f08'
        ]);
        bowl(340, 360, 55, [
            '#d9a527',
            '#e8c15a'
        ]);
        bowl(300, 560, 100, [
            '#2a1b12',
            '#4a3322',
            '#6a4a30'
        ]);
        bowl(120, 640, 55, [
            '#d89a2b',
            '#b87818'
        ]);
        for(let i = 0; i < 12; i++)leaf(60 + Math.random() * 380, 60 + Math.random() * 640, 22 + Math.random() * 14, Math.random() * 6);
    } else {
        // tomatoes, garlic, lemon, olive-oil bottle
        for (const [x, y, r] of [
            [
                120,
                230,
                46
            ],
            [
                210,
                190,
                50
            ],
            [
                160,
                320,
                42
            ]
        ]){
            dot(x, y, r, '#c4271a');
            dot(x - r * 0.3, y - r * 0.3, r * 0.22, 'rgba(255,255,255,0.35)');
            dot(x, y - r * 0.85, 8, '#3f7a2f');
        }
        ctx.fillStyle = '#d6a82a';
        ctx.fillRect(320, 150, 70, 170);
        dot(355, 150, 35, '#e0b838');
        dot(430, 390, 40, '#d9c23a');
        for (const [x, y] of [
            [
                260,
                470
            ],
            [
                350,
                520
            ]
        ]){
            dot(x, y, 46, '#efe6d2');
            dot(x, y - 40, 10, '#cdbb98');
        }
        for(let i = 0; i < 18; i++)leaf(60 + Math.random() * 380, 380 + Math.random() * 340, 22 + Math.random() * 14, Math.random() * 6);
        ctx.strokeStyle = '#6a4a2b';
        ctx.lineWidth = 16;
        ctx.beginPath();
        ctx.moveTo(300, 700);
        ctx.lineTo(430, 600);
        ctx.stroke();
        dot(250, 720, 32, '#8a5a30');
    }
    // vignette
    const vg = ctx.createRadialGradient(W / 2, H / 2, 160, W / 2, H / 2, 520);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
    return canvas;
}
/** Black quote board with gold script lettering. */ function makeQuote(lines) {
    const W = 512;
    const H = 760;
    const { canvas, ctx } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeCanvas"])(W, H);
    ctx.fillStyle = '#17140f';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#e9c987';
    ctx.fillStyle = '#e9c987';
    ctx.textAlign = 'center';
    ctx.lineWidth = 2;
    // small chef hat
    ctx.beginPath();
    ctx.arc(W / 2 - 18, 150, 22, Math.PI, 0);
    ctx.arc(W / 2 + 18, 150, 22, Math.PI, 0);
    ctx.arc(W / 2, 134, 26, Math.PI, 0);
    ctx.stroke();
    ctx.strokeRect(W / 2 - 30, 150, 60, 36);
    ctx.beginPath();
    ctx.moveTo(90, 170);
    ctx.lineTo(180, 170);
    ctx.moveTo(W - 180, 170);
    ctx.lineTo(W - 90, 170);
    ctx.stroke();
    ctx.font = `italic 500 70px ${SCRIPT}`;
    lines.forEach((l, i)=>ctx.fillText(l, W / 2, 330 + i * 110));
    ctx.beginPath();
    ctx.moveTo(90, 640);
    ctx.lineTo(210, 640);
    ctx.moveTo(W - 210, 640);
    ctx.lineTo(W - 90, 640);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2, 626);
    ctx.lineTo(W / 2 + 10, 640);
    ctx.lineTo(W / 2, 654);
    ctx.lineTo(W / 2 - 10, 640);
    ctx.closePath();
    ctx.fill();
    return canvas;
}
/** Centre wall logo: chef hat, crossed cutlery and slogan, in dark walnut. */ function makeLogo() {
    const W = 1024;
    const H = 600;
    const { canvas, ctx } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeCanvas"])(W, H);
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = '#4a2c18';
    ctx.fillStyle = '#4a2c18';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // chef hat
    ctx.beginPath();
    ctx.arc(452, 120, 50, Math.PI * 0.9, Math.PI * 1.9);
    ctx.arc(512, 85, 62, Math.PI, 0);
    ctx.arc(572, 120, 50, Math.PI * 1.1, Math.PI * 0.1);
    ctx.stroke();
    ctx.strokeRect(462, 150, 100, 52);
    // crossed knife and fork
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(430, 215);
    ctx.lineTo(590, 360);
    ctx.moveTo(594, 215);
    ctx.lineTo(434, 360);
    ctx.stroke();
    // laurels
    ctx.lineWidth = 5;
    for (const dir of [
        -1,
        1
    ]){
        for(let i = 0; i < 5; i++){
            ctx.beginPath();
            ctx.ellipse(512 + dir * (170 - i * 10), 250 + i * 22, 22, 9, dir * (0.9 - i * 0.12), 0, Math.PI * 2);
            ctx.stroke();
        }
    }
    ctx.font = `600 66px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillText('Good Food', 512, 450);
    ctx.fillText('Brings People Together', 512, 525);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(380, 570);
    ctx.lineTo(480, 570);
    ctx.moveTo(544, 570);
    ctx.lineTo(644, 570);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(512, 560);
    ctx.lineTo(522, 570);
    ctx.lineTo(512, 580);
    ctx.lineTo(502, 570);
    ctx.closePath();
    ctx.fill();
    return canvas;
}
function makeGlow() {
    const { canvas, ctx } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeCanvas"])(128, 256);
    const g = ctx.createRadialGradient(64, 128, 4, 64, 128, 128);
    g.addColorStop(0, 'rgba(255,190,100,0.55)');
    g.addColorStop(0.5, 'rgba(255,160,70,0.18)');
    g.addColorStop(1, 'rgba(255,140,50,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 256);
    return canvas;
}
function buildFeatureWall(root, _M) {
    const L = Z_END - Z_START;
    // Local frame: +x runs along the wall, +z points out into the room.
    // Rotated so local +z faces world -x (the dining room).
    const g = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
    g.position.set(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].maxX - 0.05, 0, (Z_START + Z_END) / 2);
    g.rotation.y = -Math.PI / 2;
    root.add(g);
    const { box } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeBuilders"])(g);
    const cream = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xe3c590, {
        roughness: 0.9,
        emissive: 0x3a2a12,
        emissiveIntensity: 0.55
    });
    const walnut = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x5a3720, {
        roughness: 0.5,
        metalness: 0.05
    });
    const walnutDark = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x3a2314, {
        roughness: 0.6
    });
    const black = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x0e0d0c, {
        roughness: 0.5,
        metalness: 0.4
    });
    const led = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        color: 0xffb457
    });
    // ----- layout -----
    const slats = [
        -0.16,
        -0.08,
        0,
        0.08,
        0.16
    ];
    const finXs = [];
    let cursor = -L / 2;
    const addFin = ()=>{
        const x = cursor + FIN_W / 2;
        finXs.push(x);
        box(FIN_W, WALL_TOP, 0.04, walnutDark, x, WALL_TOP / 2, 0.02);
        slats.forEach((dx, i)=>{
            box(0.065, WALL_TOP, 0.1, i % 2 ? walnut : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x6b4226, {
                roughness: 0.5
            }), x + dx, WALL_TOP / 2, 0.05);
        });
        cursor += FIN_W;
    };
    const addBay = (w, kind)=>{
        const x = cursor + w / 2;
        // cream plaster panel above the wainscot
        const ph = WALL_TOP - WAINSCOT_H;
        box(w, ph, 0.02, cream, x, WAINSCOT_H + ph / 2, 0.01);
        // walnut wainscot (deeper than the existing bottom rail so it clears it)
        box(w, WAINSCOT_H, 0.08, walnut, x, WAINSCOT_H / 2, 0.04);
        // glowing line above the wainscot
        box(w, 0.02, 0.02, led, x, WAINSCOT_H + 0.01, 0.02);
        if (kind === 'logo') {
            const logo = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](2.3, 1.35), basicMap(makeLogo(), true, 0xe8dcc8));
            logo.position.set(x, 2.1, 0.03);
            g.add(logo);
        } else {
            const fw = 0.95;
            const fh = 1.4;
            box(fw, fh, 0.05, walnut, x, FRAME_Y, 0.045);
            const art = kind === 'art1' ? makeArt('spices') : kind === 'art2' ? makeArt('veg') : kind === 'quote1' ? makeQuote([
                'Good Food',
                'Good Mood'
            ]) : makeQuote([
                'Eat',
                'Share',
                'Be Happy'
            ]);
            const pic = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](fw - 0.09, fh - 0.09), basicMap(art, false, 0xd8d0c0));
            pic.position.set(x, FRAME_Y, 0.073);
            g.add(pic);
        }
        cursor += w;
    };
    addFin();
    BAYS.forEach((b)=>{
        addBay(b.w, b.kind);
        addFin();
    });
    // ----- wall sconces on the inner fins -----
    const glowTex = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](makeGlow());
    glowTex.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
    const glowMat = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        map: glowTex,
        transparent: true,
        depthWrite: false,
        blending: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AdditiveBlending"]
    });
    finXs.slice(1, -1).forEach((x)=>{
        box(0.1, 0.3, 0.1, black, x, 1.55, 0.15);
        box(0.08, 0.012, 0.012, led, x, 1.71, 0.2); // light slit up
        box(0.08, 0.012, 0.012, led, x, 1.39, 0.2); // light slit down
        const glow = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](0.75, 1.9), glowMat);
        glow.position.set(x, 1.55, 0.104);
        g.add(glow);
    });
    // ----- cove light along the top -----
    box(L, 0.03, 0.03, led, 0, WALL_TOP - 0.02, 0.05);
    // ----- soft light so the wall reads warm, cheap: one point light -----
    const light = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PointLight"](0xffb066, 0.6 * Math.PI, 7, 1);
    light.position.set(0, 2.2, 1.0);
    g.add(light);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/three/environments/floor.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildFloor",
    ()=>buildFloor
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/threeLib/room.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/materials.ts [app-client] (ecmascript)");
;
;
;
function buildFloor(root, _M) {
    // ---------- Restaurant floor ----------
    const floor = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].width, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].depth), new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshStandardMaterial"]({
        // Warm sand porcelain tiles (60 x 60 cm) with soft tan grout
        map: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["tileTexture"])([
            201,
            169,
            126
        ], '#B5714A', 4, [
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].width / 2.4,
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].depth / 2.4
        ]),
        roughness: 0.82,
        metalness: 0
    }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].cx, 0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].cz);
    floor.receiveShadow = true;
    root.add(floor);
    // ---------- Surrounding ground ----------
    const ground = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](120, 120), new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        color: 0x000000
    }));
// ground.rotation.x = -Math.PI / 2;
// ground.position.y = -0.05;
// ground.receiveShadow = true;
// root.add(ground);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/three/environments/index.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildEnvironment",
    ()=>buildEnvironment
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$floor$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/environments/floor.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$walls$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/environments/walls.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$entrance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/environments/entrance.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$kitchen$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/environments/kitchen.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$toilet$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/environments/toilet.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$bar$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/environments/bar.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$featureWall$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/environments/featureWall.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$lighting$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/environments/lighting.ts [app-client] (ecmascript)");
;
;
;
;
;
;
;
;
function buildEnvironment(root, M) {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$lighting$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildLighting"])(root);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$floor$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildFloor"])(root, M);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$walls$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildWalls"])(root, M);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$entrance$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildEntrance"])(root, M);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$kitchen$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildKitchen"])(root, M);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$toilet$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildToilet"])(root, M);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$bar$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildBar"])(root, M);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$featureWall$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildFeatureWall"])(root, M);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/three/environments/kitchen.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildKitchen",
    ()=>buildKitchen
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/threeLib/room.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/builders.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/canvas.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/materials.ts [app-client] (ecmascript)");
;
;
;
;
;
function buildKitchen(root, M) {
    const { box } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeBuilders"])(root);
    // ---------- Kitchen configuration ----------
    const BACK_Z = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].minZ;
    const K_X = 0.8;
    const K_W = 1.6;
    const DOORWAY_H = 2.4;
    // ---------- Lighting helper ----------
    const pointLight = (color, intensity, distance, x, y, z)=>{
        const light = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PointLight"](color, intensity * Math.PI, distance, 1);
        light.position.set(x, y, z);
        root.add(light);
    };
    // ---------- KITCHEN sign ----------
    {
        const px = 256;
        const py = 64;
        const { canvas, ctx } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeCanvas"])(px, py);
        ctx.fillStyle = '#16181b';
        ctx.fillRect(0, 0, px, py);
        ctx.strokeStyle = '#b08d4a';
        ctx.lineWidth = 4;
        ctx.strokeRect(3, 3, px - 6, py - 6);
        ctx.fillStyle = '#f1e6d4';
        ctx.font = 'bold 32px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('KITCHEN', px / 2, py / 2 + 2);
        const texture = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](canvas);
        texture.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
        const sign = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](1.2, 0.3), new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
            map: texture
        }));
        sign.position.set(K_X, DOORWAY_H + 0.38, BACK_Z + 0.06);
        root.add(sign);
    }
    // ---------- Kitchen dimensions ----------
    const KD = 2.6;
    const KW = K_W + 1.2;
    const z0 = BACK_Z - 0.05;
    const zc = z0 - KD / 2;
    // ---------- Kitchen floor ----------
    const kitchenFloor = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](KW, KD), new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshStandardMaterial"]({
        map: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["tileTexture"])([
            60,
            62,
            66
        ], '#1d1f22', 4, [
            2,
            2
        ]),
        roughness: 0.5
    }));
    kitchenFloor.rotation.x = -Math.PI / 2;
    kitchenFloor.position.set(K_X, 0.01, zc);
    kitchenFloor.receiveShadow = true;
    root.add(kitchenFloor);
    // ---------- Kitchen walls ----------
    // Same warm cream plaster as every other wall in the restaurant
    const wallMat = M.plaster;
    const charcoal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x2a2420, {
        roughness: 0.6
    });
    const walnut = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x5a3720, {
        roughness: 0.5,
        metalness: 0.05
    });
    // Left wall
    box(0.1, 3.35, KD, wallMat, K_X - KW / 2, 1.68, zc);
    // Right wall
    box(0.1, 3.35, KD, wallMat, K_X + KW / 2, 1.68, zc);
    // Back wall
    box(KW, 3.35, 0.1, wallMat, K_X, 1.68, z0 - KD);
    // ---------- Kitchen finishes ----------
    const WH = 3.35; // wall height
    const WT = 0.1; // wall thickness
    const xL = K_X - KW / 2;
    const xR = K_X + KW / 2;
    const zB = z0 - KD;
    // Charcoal wall caps
    box(WT + 0.02, 0.04, KD + WT, charcoal, xL, WH + 0.02, zc);
    box(WT + 0.02, 0.04, KD + WT, charcoal, xR, WH + 0.02, zc);
    box(KW + WT, 0.04, WT + 0.02, charcoal, K_X, WH + 0.02, zB);
    // Walnut base panelling on the side walls (inside faces)
    box(0.03, 1.0, KD - WT, walnut, xL + WT / 2 + 0.015, 0.5, zc);
    box(0.03, 1.0, KD - WT, walnut, xR - WT / 2 - 0.015, 0.5, zc);
    box(0.035, 0.03, KD - WT, M.brass, xL + WT / 2 + 0.018, 1.015, zc); // brass cap rail
    box(0.035, 0.03, KD - WT, M.brass, xR - WT / 2 - 0.018, 1.015, zc);
    // White tile splashback behind the prep counter
    const tileMat = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshStandardMaterial"]({
        map: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["tileTexture"])([
            236,
            233,
            224
        ], '#c4bdac', 8, [
            3,
            1.5
        ]),
        roughness: 0.25
    });
    box(KW - WT * 2, 1.1, 0.02, tileMat, K_X, 1.5, zB + WT / 2 + 0.01);
    box(KW - WT * 2, 0.025, 0.03, M.brass, K_X, 2.065, zB + WT / 2 + 0.015); // brass trim
    // ---------- Stainless-steel preparation counter ----------
    const steelTop = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xb8bcc0, {
        roughness: 0.35,
        metalness: 0.8
    });
    // Counter body
    box(KW - 0.3, 0.9, 0.6, steelTop, K_X, 0.45, z0 - KD + 0.4);
    // Countertop
    box(KW - 0.3, 0.05, 0.66, M.chrome, K_X, 0.92, z0 - KD + 0.4);
    // ---------- Kitchen lighting ----------
    pointLight(0xffe2b8, 1.0, 6, K_X, 2.8, zc);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/three/environments/lighting.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildLighting",
    ()=>buildLighting
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
;
function buildLighting(root) {
    // Ambient light provides soft illumination throughout the environment.
    const ambient = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AmbientLight"](0xffffff, 0.35);
    root.add(ambient);
    // Directional light provides general illumination and shadows.
    const directional = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DirectionalLight"](0xffffff, 1.0);
    directional.position.set(4, 8, 5);
    directional.castShadow = true;
    directional.shadow.mapSize.set(1024, 1024);
    directional.shadow.camera.near = 0.5;
    directional.shadow.camera.far = 30;
    root.add(directional);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/three/environments/toilet.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildToilet",
    ()=>buildToilet
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/threeLib/room.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/builders.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/canvas.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/materials.ts [app-client] (ecmascript)");
;
;
;
;
;
function buildToilet(root, M) {
    const { box, cyl } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeBuilders"])(root);
    // ---------- Restroom configuration ----------
    const BACK_Z = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].minZ;
    const TOILET_X1 = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].maxX - 0.05;
    const TOILET_X0 = TOILET_X1 - 2.2;
    const TOILET_Z = -5.2;
    const DOORWAY_H = 2.4;
    const TOILET_DOOR_W = 0.9;
    // 'bar' = door on the left wall
    // 'front' = door facing the dining area
    const TOILET_DOOR_SIDE = 'bar';
    const x0 = TOILET_X0;
    const x1 = TOILET_X1;
    const zf = TOILET_Z;
    const zb = BACK_Z + 0.05;
    const cxT = (x0 + x1) / 2;
    const zc = (zf + zb) / 2;
    const len = Math.abs(zf - zb);
    const wallH = 3.0;
    const t = 0.1;
    const DW = TOILET_DOOR_W;
    const doorOnBarSide = TOILET_DOOR_SIDE === 'bar';
    // Same warm cream plaster as every other wall in the restaurant
    const wallMat = M.plaster;
    // ---------- Restroom floor ----------
    const toiletFloor = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](x1 - x0, len), new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshStandardMaterial"]({
        map: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["tileTexture"])([
            60,
            62,
            66
        ], '#1d1f22', 4, [
            1,
            1
        ]),
        roughness: 0.5
    }));
    toiletFloor.rotation.x = -Math.PI / 2;
    toiletFloor.position.set(cxT, 0.01, zc);
    toiletFloor.receiveShadow = true;
    root.add(toiletFloor);
    // ---------- Right wall ----------
    box(t, wallH, len, wallMat, x1, wallH / 2, zc);
    // ---------- Left wall ----------
    if ("TURBOPACK compile-time truthy", 1) {
        const piece = Math.abs(len - DW) / 2;
        // Section beside the back wall
        box(t, wallH, piece, wallMat, x0, wallH / 2, zb + piece / 2);
        // Section beside the front wall
        box(t, wallH, piece, wallMat, x0, wallH / 2, zf - piece / 2);
        // Wall above the doorway
        box(t, wallH - DOORWAY_H, DW, wallMat, x0, (wallH + DOORWAY_H) / 2, zc);
    } else //TURBOPACK unreachable
    ;
    // ---------- Front wall ----------
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    else {
        box(x1 - x0, wallH, t, wallMat, cxT, wallH / 2, zf);
    }
    // ---------- Finishes: walnut reeded cladding outside, charcoal wall tops ----------
    const charcoal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x2a2420, {
        roughness: 0.6
    });
    const walnutBack = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x2a1a10, {
        roughness: 0.8
    });
    const walnutDoor = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x5a3720, {
        roughness: 0.5,
        metalness: 0.05
    });
    const reedMat = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xffffff, {
        roughness: 0.48,
        metalness: 0.05
    });
    const reedTones = [
        0x6a4025,
        0x5b3520,
        0x744a2b,
        0x4e2e1b
    ];
    /**
   * Vertical reeded walnut strip on the OUTSIDE of a wall.
   * axis 'z': wall runs along z (left/right wall); axis 'x': wall runs along x (front wall).
   * `fixed` is the coordinate of the wall face the reeds sit on, `out` is +1/-1 (outward direction).
   */ const reeded = (axis, a0, a1, face, out, y0, y1)=>{
        const span = a1 - a0;
        if (span <= 0.02) return;
        const h = y1 - y0;
        const n = Math.max(1, Math.round(span / 0.1));
        const fixed = face + out * 0.045;
        // dark backing so gaps between reeds are not bright
        if (axis === 'z') box(0.02, h, span, walnutBack, face + out * 0.01, y0 + h / 2, (a0 + a1) / 2);
        else box(span, h, 0.02, walnutBack, (a0 + a1) / 2, y0 + h / 2, face + out * 0.01);
        const reeds = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["InstancedMesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CylinderGeometry"](0.043, 0.043, h, 10), reedMat, n);
        const dummy = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Object3D"]();
        const col = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Color"]();
        for(let i = 0; i < n; i++){
            const a = a0 + (i + 0.5) * span / n;
            if (axis === 'z') dummy.position.set(fixed, y0 + h / 2, a);
            else dummy.position.set(a, y0 + h / 2, fixed);
            dummy.updateMatrix();
            reeds.setMatrixAt(i, dummy.matrix);
            col.setHex(reedTones[(i * 7 + (i >> 2)) % reedTones.length]);
            reeds.setColorAt(i, col);
        }
        reeds.instanceMatrix.needsUpdate = true;
        if (reeds.instanceColor) reeds.instanceColor.needsUpdate = true;
        reeds.castShadow = true;
        reeds.receiveShadow = true;
        root.add(reeds);
    };
    const clad = wallH - 0.05;
    // Left wall (faces the dining room)
    if ("TURBOPACK compile-time truthy", 1) {
        const piece = Math.abs(len - DW) / 2;
        reeded('z', zb, zb + piece, x0 - t / 2, -1, 0, clad);
        reeded('z', zf - piece, zf, x0 - t / 2, -1, 0, clad);
        reeded('z', zc - DW / 2, zc + DW / 2, x0 - t / 2, -1, DOORWAY_H, clad); // above the door
    } else //TURBOPACK unreachable
    ;
    // Front wall (faces the dining room)
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    else {
        reeded('x', x0 - t / 2, x1, zf + t / 2, 1, 0, clad);
    }
    // Charcoal wall caps (sharp outline in the top-down view)
    box(t + 0.02, 0.04, len + t, charcoal, x0, wallH + 0.02, zc);
    box(t + 0.02, 0.04, len + t, charcoal, x1, wallH + 0.02, zc);
    box(x1 - x0 + t, 0.04, t + 0.02, charcoal, cxT, wallH + 0.02, zf);
    // Brass strip along the top of the cladding
    box(0.03, 0.025, len, M.brass, x0 - t / 2 - 0.09, wallH - 0.04, zc);
    box(x1 - x0, 0.025, 0.03, M.brass, cxT, wallH - 0.04, zf + t / 2 + 0.09);
    // ---------- Restroom door ----------
    const doorG = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
    if ("TURBOPACK compile-time truthy", 1) {
        doorG.position.set(x0, 0, zc);
        doorG.rotation.y = -Math.PI / 2;
    } else //TURBOPACK unreachable
    ;
    root.add(doorG);
    const D = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeBuilders"])(doorG);
    // Door frame: left and right
    D.box(0.08, DOORWAY_H, 0.14, M.brass, -DW / 2, DOORWAY_H / 2, 0, doorG);
    D.box(0.08, DOORWAY_H, 0.14, M.brass, DW / 2, DOORWAY_H / 2, 0, doorG);
    // Door frame: top
    D.box(DW + 0.08, 0.08, 0.14, M.brass, 0, DOORWAY_H + 0.04, 0, doorG);
    // Door leaf
    D.box(DW - 0.04, DOORWAY_H - 0.02, 0.05, walnutDoor, 0, (DOORWAY_H - 0.02) / 2, 0, doorG);
    // Door handle
    D.cyl(0.018, 0.018, 0.25, M.brass, DW / 2 - 0.12, 1.0, 0.07, doorG, 12);
    // Hinges
    for (const y of [
        0.4,
        1.2,
        2.0
    ]){
        D.cyl(0.02, 0.02, 0.1, M.metal, -DW / 2 + 0.03, y, 0, doorG, 10);
    }
    // ---------- TOILET sign ----------
    {
        const px = 256;
        const py = 82;
        const { canvas, ctx } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeCanvas"])(px, py);
        ctx.fillStyle = '#17140f';
        ctx.fillRect(0, 0, px, py);
        ctx.strokeStyle = '#c9a15a';
        ctx.lineWidth = 4;
        ctx.strokeRect(3, 3, px - 6, py - 6);
        ctx.fillStyle = '#e9c987';
        ctx.font = 'bold 41px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('TOILET', px / 2, py / 2 + 2);
        const texture = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](canvas);
        texture.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
        const plate = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](0.62, 0.2), new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
            map: texture,
            transparent: true
        }));
        plate.position.set(0, 1.75, 0.04);
        doorG.add(plate);
    }
    // ---------- Toilet bowl ----------
    cyl(0.18, 0.14, 0.4, M.ceramic, x1 - 0.55, 0.2, zb + 0.45, null, 20);
    // Cistern
    box(0.42, 0.4, 0.18, M.ceramic, x1 - 0.55, 0.6, zb + 0.12);
    // Wash basin
    box(0.4, 0.1, 0.5, M.ceramic, x1 - 0.35, 0.85, zc + 0.3);
    // Basin pedestal
    cyl(0.06, 0.06, 0.8, M.ceramic, x1 - 0.3, 0.4, zc + 0.3, null, 12);
    // ---------- Restroom lighting ----------
    const light = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PointLight"](0xffe2b8, 0.6 * Math.PI, 4, 1);
    light.position.set(cxT, 2.6, zc);
    root.add(light);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/three/environments/walls.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildWalls",
    ()=>buildWalls
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/threeLib/room.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/builders.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/materials.ts [app-client] (ecmascript)");
;
;
;
;
function buildWalls(root, M) {
    const { box } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeBuilders"])(root);
    // ---------- Wall materials ----------
    const wallMat = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x7d7d7a, {
        roughness: 0.9
    });
    // ---------- Glass and solid wall builder ----------
    const glassWall = (len, axis, fixed, center = 0, solid = false, segments = 2)=>{
        const g = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
        const H = 3.4;
        const A = (w, h, d, m, a, y)=>axis === 'z' ? box(d, h, w, m, fixed, y, a + center, g) : box(w, h, d, m, a + center, y, fixed, g);
        // Bottom rail
        A(len, 0.3, 0.2, M.dark, 0, 0.15);
        // Top rail
        A(len, 0.2, 0.2, M.metal, 0, H);
        // Vertical metal posts
        if (!solid) {
            for(let i = 0; i <= segments; i++){
                A(0.12, H, 0.2, M.metal, -len / 2 + i * len / segments, H / 2);
            }
        }
        const material = solid ? M.plaster : M.glass;
        const thickness = solid ? 0.3 : 0.04;
        // Move thick solid walls outward to preserve their inner faces.
        const offset = solid ? ((axis === 'z' ? fixed > __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].cx : fixed > __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].cz) ? 1 : -1) * ((thickness - 0.1) / 2) : 0;
        const pane = axis === 'z' ? box(thickness, H - 0.3, len, material, fixed + offset, H / 2 + 0.1, center, g) : box(len, H - 0.3, thickness, material, center, H / 2 + 0.1, fixed + offset, g);
        pane.castShadow = solid;
        root.add(g);
    };
    // ---------- Back wall with kitchen opening ----------
    const BACK_Z = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].minZ;
    const DOORWAY_H = 2.4;
    const K_X = 0.8;
    const K_W = 1.6;
    const gaps = [
        {
            x: K_X,
            w: K_W
        }
    ];
    let cursor = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].minX;
    for (const gp of gaps){
        const from = gp.x - gp.w / 2;
        // Solid wall before the kitchen opening
        glassWall(from - cursor, 'x', BACK_Z, (cursor + from) / 2, true);
        // Wall above the kitchen opening
        box(gp.w, 3.35 - DOORWAY_H, 0.3, M.plaster, gp.x, (3.35 + DOORWAY_H) / 2, BACK_Z - 0.1);
        // Metal rail above the opening
        box(gp.w, 0.2, 0.2, M.metal, gp.x, 3.4, BACK_Z);
        // Left door frame
        box(0.08, DOORWAY_H, 0.14, M.brass, gp.x - gp.w / 2, DOORWAY_H / 2, BACK_Z);
        // Right door frame
        box(0.08, DOORWAY_H, 0.14, M.brass, gp.x + gp.w / 2, DOORWAY_H / 2, BACK_Z);
        // Top door frame
        box(gp.w + 0.08, 0.08, 0.14, M.brass, gp.x, DOORWAY_H + 0.04, BACK_Z);
        cursor = gp.x + gp.w / 2;
    }
    // Final solid section of the back wall
    glassWall(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].maxX - cursor, 'x', BACK_Z, (cursor + __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].maxX) / 2, true);
    // ---------- Left wall: glass ----------
    glassWall(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].depth, 'z', __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].minX, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].cz);
    // ---------- Right wall: solid ----------
    glassWall(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].depth, 'z', __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].maxX, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].cz, true);
    // ---------- Front wall: glass sections ----------
    const DOOR_X = 0;
    const DOOR_W = 3;
    const DOOR_Z = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].maxZ;
    const leftEnd = DOOR_X - DOOR_W / 2;
    const rightStart = DOOR_X + DOOR_W / 2;
    // Glass section to the left of the entrance
    glassWall(leftEnd - __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].minX, 'x', DOOR_Z, (__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].minX + leftEnd) / 2);
    // Glass section to the right of the entrance
    glassWall(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].maxX - rightStart, 'x', DOOR_Z, (rightStart + __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].maxX) / 2);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/three/furniture.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildTable",
    ()=>buildTable,
    "createMarker",
    ()=>createMarker
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$seats$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/threeLib/seats.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/builders.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/canvas.ts [app-client] (ecmascript)");
;
;
;
;
const MARKER_W = 256;
const MARKER_H = 88;
function createMarker(id) {
    const { canvas, ctx: x } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeCanvas"])(MARKER_W, MARKER_H);
    const texture = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](canvas);
    // Canvas colours are sRGB; without this three.js treats them as linear and they look washed out.
    texture.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
    // toneMapped: false keeps the scene's ACES tone mapping from dulling the label colours.
    const sprite = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Sprite"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SpriteMaterial"]({
        map: texture,
        depthTest: false,
        toneMapped: false
    }));
    sprite.scale.set(1.6, 1.6 * (MARKER_H / MARKER_W), 1);
    sprite.renderOrder = 5;
    sprite.userData.tid = id;
    const draw = (color, label)=>{
        x.clearRect(0, 0, MARKER_W, MARKER_H);
        const pad = 5;
        const w = MARKER_W - pad * 2;
        const h = MARKER_H - pad * 2;
        const r = h / 2;
        x.beginPath();
        x.moveTo(pad + r, pad);
        x.arcTo(pad + w, pad, pad + w, pad + h, r);
        x.arcTo(pad + w, pad + h, pad, pad + h, r);
        x.arcTo(pad, pad + h, pad, pad, r);
        x.arcTo(pad, pad, pad + w, pad, r);
        x.closePath();
        x.fillStyle = '#' + color.toString(16).padStart(6, '0');
        x.fill();
        x.lineWidth = 5;
        x.strokeStyle = '#fff';
        x.stroke();
        x.fillStyle = '#fff';
        x.font = 'bold 40px sans-serif';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText(label, MARKER_W / 2, MARKER_H / 2 + 3);
        texture.needsUpdate = true;
    };
    return {
        sprite,
        draw
    };
}
/** Open-ended curved band (part of a cylinder). Its middle sits at the back (-z) of the chair. */ function band(r, h, wrap, m, y) {
    const geo = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CylinderGeometry"](r, r, h, 32, 1, true, Math.PI - wrap / 2, wrap);
    const mesh = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](geo, m);
    mesh.position.y = y;
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
}
/**
 * "Horn" chair: wooden frame, curved top rail, black leather seat.
 * Local space: the chair faces +z, the backrest is at -z.
 */ function addChair(parent, M, x, z, rotY) {
    const c = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
    c.position.set(x, 0, z);
    c.rotation.y = rotY;
    const { box, cyl } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeBuilders"])(c);
    const SEAT_Y = 0.43; // top of the wooden seat frame
    const R = 0.27; // radius of the curved back rail
    const postX = 0.19;
    const postZ = -Math.sqrt(R * R - postX * postX); // back posts sit exactly on the rail's arc
    // Seat frame (four rails)
    box(0.46, 0.06, 0.04, M.chairWood, 0, SEAT_Y - 0.03, 0.2, c); // front
    box(0.46, 0.06, 0.04, M.chairWood, 0, SEAT_Y - 0.03, postZ, c); // back
    box(0.04, 0.06, 0.4, M.chairWood, -0.21, SEAT_Y - 0.03, 0, c); // left
    box(0.04, 0.06, 0.4, M.chairWood, 0.21, SEAT_Y - 0.03, 0, c); // right
    // Black leather cushion
    box(0.44, 0.07, 0.43, M.leather, 0, SEAT_Y + 0.035, 0.0, c);
    // Front legs: tapered, slightly splayed
    for (const sx of [
        -1,
        1
    ]){
        const leg = cyl(0.024, 0.014, 0.44, M.chairWood, sx * 0.2, 0.22, 0.19, c, 12);
        leg.rotation.z = sx * 0.05;
        leg.rotation.x = -0.05;
    }
    // Rear legs run straight up into the back posts
    for (const sx of [
        -1,
        1
    ])cyl(0.02, 0.016, 0.88, M.chairWood, sx * postX, 0.44, postZ, c, 12);
    // Curved top rail ("horn") wrapping round the back, ends curl forward
    c.add(band(R, 0.09, Math.PI * 1.05, M.chairWood, 0.84));
    c.add(band(R + 0.02, 0.09, Math.PI * 1.05, M.chairWood, 0.84)); // second shell gives it thickness
    parent.add(c);
}
function buildTable(t, M, scene) {
    const g = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
    g.position.set(t.x, 0, t.z);
    // [ROTATION] optional per-table rotation in degrees (see `rot` in lib/types.ts)
    g.rotation.y = (t.rot ?? 0) * Math.PI / 180;
    const { box, cyl } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeBuilders"])(g);
    // Thick honey-wood top
    if (t.shape === 'round') cyl(t.r, t.r, 0.1, M.tableWood, 0, 0.76, 0, g, 48);
    else box(t.w, 0.1, t.d, M.tableWood, 0, 0.76, 0, g);
    // Black steel frame: two U-shaped sides joined by a stretcher
    const hx = t.shape === 'round' ? t.r * 0.62 : t.w / 2 - 0.14;
    const hz = t.shape === 'round' ? t.r * 0.62 : t.d / 2 - 0.12;
    const S = 0.05; // tube thickness
    for (const sx of [
        -1,
        1
    ]){
        for (const sz of [
            -1,
            1
        ])box(S, 0.71, S, M.steel, sx * hx, 0.355, sz * hz, g); // posts
        box(S, S, hz * 2 + S, M.steel, sx * hx, S / 2, 0, g); // floor rail
        box(S, S, hz * 2 + S, M.steel, sx * hx, 0.705 - S / 2, 0, g); // rail under the top
    }
    box(hx * 2, 0.04, 0.04, M.steel, 0, 0.02, 0, g); // floor stretcher
    // Chairs + place settings
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$seats$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["seatPositions"])(t).forEach(([sx, sz, srot])=>{
        addChair(g, M, sx, sz, srot);
        // Place setting: the chair position pulled in so it lands on the table top
        const clamp = (v, lim)=>Math.max(-lim, Math.min(lim, v));
        const k = t.shape === 'round' ? t.r - 0.28 : 0;
        const px = t.shape === 'round' ? Math.sin(srot + Math.PI) * k : clamp(sx, t.w / 2 - 0.2);
        const pz = t.shape === 'round' ? Math.cos(srot + Math.PI) * k : clamp(sz, t.d / 2 - 0.2);
        cyl(0.13, 0.1, 0.02, M.ceramic, px, 0.82, pz, g, 16);
        box(0.015, 0.004, 0.15, M.chrome, px + 0.17, 0.822, pz, g);
        const glass = cyl(0.04, 0.035, 0.11, M.glass, px * 1.05 + 0.08, 0.86, pz * 1.05, g, 8);
        glass.castShadow = false;
    });
    // Centerpiece: white vase + flower
    cyl(0.04, 0.06, 0.14, M.ceramic, 0, 0.88, 0, g, 10);
    const flower = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ConeGeometry"](0.06, 0.2, 6), M.leaf);
    flower.position.y = 1.05;
    g.add(flower);
    // Status label marker
    const marker = createMarker(t.id);
    marker.sprite.position.y = 2;
    g.add(marker.sprite);
    // Tag every mesh so raycasting can map hits back to a table
    g.traverse((o)=>{
        if (o.isMesh) o.userData.tid = t.id;
    });
    scene.add(g);
    return {
        def: t,
        group: g,
        marker
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/three/materials.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createMaterials",
    ()=>createMaterials,
    "mat",
    ()=>mat,
    "tileTexture",
    ()=>tileTexture
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/canvas.ts [app-client] (ecmascript)");
;
;
const mat = (color, o = {})=>new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshStandardMaterial"]({
        color,
        roughness: 0.7,
        metalness: 0,
        ...o
    });
function tileTexture(base, line, n, repeat) {
    const { canvas, ctx: x } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeCanvas"])(256);
    const s = 256 / n;
    for(let i = 0; i < n; i++){
        for(let j = 0; j < n; j++){
            const v = Math.random() * 14 - 7;
            x.fillStyle = `rgb(${base[0] + v | 0},${base[1] + v | 0},${base[2] + v | 0})`;
            x.fillRect(i * s, j * s, s, s);
        }
    }
    x.strokeStyle = line;
    x.lineWidth = 3;
    for(let i = 0; i <= n; i++){
        x.beginPath();
        x.moveTo(i * s, 0);
        x.lineTo(i * s, 256);
        x.moveTo(0, i * s);
        x.lineTo(256, i * s);
        x.stroke();
    }
    const t = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](canvas);
    t.wrapS = t.wrapT = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RepeatWrapping"];
    t.repeat.set(repeat[0], repeat[1]);
    t.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
    t.anisotropy = 4;
    return t;
}
function woodMaterial(base = '#70452b', roughness = 0.42) {
    const { canvas, ctx: x } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeCanvas"])(256);
    x.fillStyle = base;
    x.fillRect(0, 0, 256, 256);
    for(let i = 0; i < 90; i++){
        x.strokeStyle = `rgba(${30 + Math.random() * 40 | 0},${15 + Math.random() * 20 | 0},5,${0.15 + Math.random() * 0.25})`;
        x.lineWidth = 1 + Math.random() * 2;
        x.beginPath();
        const y = Math.random() * 256;
        x.moveTo(0, y);
        x.bezierCurveTo(80, y + Math.random() * 8 - 4, 170, y + Math.random() * 8 - 4, 256, y);
        x.stroke();
    }
    const t = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](canvas);
    t.wrapS = t.wrapT = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RepeatWrapping"];
    t.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
    return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshStandardMaterial"]({
        map: t,
        roughness,
        metalness: 0.05,
        side: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DoubleSide"]
    });
}
/** Warm-white speckled plaster used for the solid walls. */ function plasterMaterial() {
    const { canvas, ctx: x } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$canvas$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeCanvas"])(256);
    x.fillStyle = '#e6d2a8'; // warm cream plaster (shared by all solid walls)
    x.fillRect(0, 0, 256, 256);
    for(let i = 0; i < 2500; i++){
        const v = Math.random() * 40 - 20 | 0;
        x.fillStyle = `rgba(${128 + v},${120 + v},${108 + v},0.12)`;
        x.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    const t = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](canvas);
    t.wrapS = t.wrapT = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RepeatWrapping"];
    t.repeat.set(3, 2);
    t.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
    return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshStandardMaterial"]({
        map: t,
        roughness: 0.92,
        metalness: 0
    });
}
function createMaterials() {
    return {
        wood: woodMaterial(),
        plaster: plasterMaterial(),
        // Table / chair set
        tableWood: woodMaterial('#B88750', 0.5),
        chairWood: woodMaterial('#98652F', 0.55),
        steel: mat(0x25282a, {
            roughness: 0.45,
            metalness: 0.6
        }),
        leather: mat(0x000000, {
            roughness: 0.2
        }),
        leaf: mat(0x527a50, {
            roughness: 0.7
        }),
        chrome: mat(0xd0d4d8, {
            roughness: 0.2,
            metalness: 0.9
        }),
        cream: mat(0xf2ebdd, {
            roughness: 0.88,
            metalness: 0
        }),
        black: mat(0x101010, {
            roughness: 0.82,
            metalness: 0
        }),
        brass: mat(0xc9a15a, {
            roughness: 0.28,
            metalness: 0.65,
            emissive: 0x3d2c0f,
            emissiveIntensity: 0.7
        }),
        dark: mat(0x2b2f36, {
            roughness: 0.5,
            metalness: 0.4
        }),
        metal: mat(0x1d2025, {
            roughness: 0.35,
            metalness: 0.8
        }),
        glass: mat(0xa8d0e0, {
            transparent: true,
            opacity: 0.18,
            roughness: 0.02,
            metalness: 0.3
        }),
        ceramic: mat(0xf6f3ee, {
            roughness: 0.3
        }),
        teal: mat(0x174a52, {
            roughness: 0.85
        }),
        warm: new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
            color: 0xffc27a
        }),
        shelfGlow: new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
            color: 0xffc77d
        }),
        // bottle liquids / labels
        amber: [
            0x9b5418,
            0x6d3512,
            0x3f2416,
            0xb87927
        ].map((c)=>mat(c, {
                roughness: 0.24,
                metalness: 0.08
            })),
        beer: [
            0x56351b,
            0x24553a
        ].map((c)=>mat(c, {
                roughness: 0.25,
                metalness: 0.04
            })),
        labels: [
            0xe7d7b4,
            0xb8c4a2,
            0xeadfc9
        ].map((c)=>mat(c, {
                roughness: 0.8
            }))
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]})(),
"[project]/src/three/environments/bar.ts [app-client] (ecmascript)", ((__turbopack_context__, module, exports) => {

if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=src_19khqxsf21skr._.js.map