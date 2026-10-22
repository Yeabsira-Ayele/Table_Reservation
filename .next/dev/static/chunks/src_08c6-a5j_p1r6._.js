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
const toolBtn = 'flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-line bg-card/90 p-0 ' + 'text-foreground shadow-sm backdrop-blur transition-colors hover:border-primary ' + 'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line';
const activeBtn = '!border-primary !bg-primary !text-primary-foreground';
function Viewport({ view, markers, onPick, onResetView, onViewChange }) {
    _s();
    const containerRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const canvasRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const needleRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const engineRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const pickRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(onPick);
    pickRef.current = onPick;
    const [spinning, setSpinning] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isFullscreen, setIsFullscreen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false); // native fullscreen
    const [isFakeFullscreen, setIsFakeFullscreen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false); // iPhone fallback
    const expanded = isFullscreen || isFakeFullscreen;
    const isPlan = view === 'plan';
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
            if (view === 'plan') setSpinning(false); // rotation is locked in floor view
        }
    }["Viewport.useEffect"], [
        view
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Viewport.useEffect": ()=>{
            engineRef.current?.setAutoRotate(spinning);
        }
    }["Viewport.useEffect"], [
        spinning
    ]);
    // ---------- Fullscreen ----------
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Viewport.useEffect": ()=>{
            const onChange = {
                "Viewport.useEffect.onChange": ()=>setIsFullscreen(document.fullscreenElement === containerRef.current)
            }["Viewport.useEffect.onChange"];
            document.addEventListener('fullscreenchange', onChange);
            return ({
                "Viewport.useEffect": ()=>document.removeEventListener('fullscreenchange', onChange)
            })["Viewport.useEffect"];
        }
    }["Viewport.useEffect"], []);
    // Fake fullscreen: lock page scroll and allow Esc
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Viewport.useEffect": ()=>{
            if (!isFakeFullscreen) return;
            const prev = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            const onKey = {
                "Viewport.useEffect.onKey": (e)=>{
                    if (e.key === 'Escape') setIsFakeFullscreen(false);
                }
            }["Viewport.useEffect.onKey"];
            window.addEventListener('keydown', onKey);
            return ({
                "Viewport.useEffect": ()=>{
                    document.body.style.overflow = prev;
                    window.removeEventListener('keydown', onKey);
                }
            })["Viewport.useEffect"];
        }
    }["Viewport.useEffect"], [
        isFakeFullscreen
    ]);
    const toggleFullscreen = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "Viewport.useCallback[toggleFullscreen]": async ()=>{
            const el = containerRef.current;
            if (!el) return;
            if (isFakeFullscreen) return setIsFakeFullscreen(false);
            if (document.fullscreenElement) return void await document.exitFullscreen();
            if (el.requestFullscreen) {
                try {
                    await el.requestFullscreen(); // the container, so the buttons stay visible
                    return;
                } catch  {
                /* fall back below */ }
            }
            setIsFakeFullscreen(true);
        }
    }["Viewport.useCallback[toggleFullscreen]"], [
        isFakeFullscreen
    ]);
    const handleReset = ()=>{
        setSpinning(false);
        engineRef.current?.reset();
        onResetView();
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        ref: containerRef,
        className: `relative min-h-0 min-w-0 overflow-hidden overscroll-contain bg-background ${isFakeFullscreen ? 'fixed inset-0 z-50 h-dvh w-screen rounded-none' : 'h-full w-full rounded-2xl'}`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("canvas", {
                ref: canvasRef,
                className: "absolute inset-0 block h-full w-full select-none outline-none"
            }, void 0, false, {
                fileName: "[project]/src/components/Viewport.tsx",
                lineNumber: 118,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "pointer-events-none absolute left-3 top-3 z-10 pt-[env(safe-area-inset-top)]",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card/90 shadow-sm backdrop-blur",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        ref: needleRef,
                        className: "relative h-6 w-6",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "absolute left-1/2 top-0 h-3 w-0.5 -translate-x-1/2 rounded-full bg-primary"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Viewport.tsx",
                                lineNumber: 124,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "absolute bottom-0 left-1/2 h-3 w-0.5 -translate-x-1/2 rounded-full bg-foreground/30"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Viewport.tsx",
                                lineNumber: 125,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Viewport.tsx",
                        lineNumber: 123,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/components/Viewport.tsx",
                    lineNumber: 122,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/Viewport.tsx",
                lineNumber: 121,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "absolute right-3 top-3 z-10 flex flex-col gap-1.5 pt-[env(safe-area-inset-top)]",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: `${toolBtn} text-xs font-semibold`,
                        title: isPlan ? '3D view' : 'Floor plan view',
                        "aria-label": isPlan ? 'Switch to 3D view' : 'Switch to floor plan view',
                        onClick: ()=>onViewChange?.(isPlan ? '3d' : 'plan'),
                        children: isPlan ? '3D' : '2D'
                    }, void 0, false, {
                        fileName: "[project]/src/components/Viewport.tsx",
                        lineNumber: 132,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: `${toolBtn} ${spinning ? activeBtn : ''}`,
                        title: "Auto-rotate",
                        "aria-label": "Toggle auto-rotate",
                        "aria-pressed": spinning,
                        disabled: isPlan,
                        onClick: ()=>setSpinning((s)=>!s),
                        children: "⟳"
                    }, void 0, false, {
                        fileName: "[project]/src/components/Viewport.tsx",
                        lineNumber: 142,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: toolBtn,
                        title: "Reset view",
                        "aria-label": "Reset view",
                        onClick: handleReset,
                        children: "⌂"
                    }, void 0, false, {
                        fileName: "[project]/src/components/Viewport.tsx",
                        lineNumber: 154,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: toolBtn,
                        title: expanded ? 'Exit fullscreen' : 'Fullscreen',
                        "aria-label": expanded ? 'Exit fullscreen' : 'Enter fullscreen',
                        onClick: toggleFullscreen,
                        children: expanded ? '✕' : '⛶'
                    }, void 0, false, {
                        fileName: "[project]/src/components/Viewport.tsx",
                        lineNumber: 158,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Viewport.tsx",
                lineNumber: 131,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Viewport.tsx",
        lineNumber: 112,
        columnNumber: 5
    }, this);
}
_s(Viewport, "LcWithDNU7r8GOxP2ElMJoXc8I4=");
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
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/threeLib/tables.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Viewport$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Viewport.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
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
    _s();
    const [view, setView] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('3d');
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
                        lineNumber: 19,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-3 text-base opacity-70",
                        children: "Drag to look around, scroll to zoom, and click a table to see it."
                    }, void 0, false, {
                        fileName: "[project]/src/components/home/RestaurantSection.tsx",
                        lineNumber: 22,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/home/RestaurantSection.tsx",
                lineNumber: 18,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "h-[70vh] min-h-[520px] w-full overflow-hidden bg-black shadow-xl",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Viewport$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                    view: view,
                    markers: markers,
                    onPick: (id)=>console.log('table clicked:', id),
                    onResetView: ()=>setView('3d'),
                    onViewChange: setView
                }, void 0, false, {
                    fileName: "[project]/src/components/home/RestaurantSection.tsx",
                    lineNumber: 29,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/home/RestaurantSection.tsx",
                lineNumber: 28,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/home/RestaurantSection.tsx",
        lineNumber: 17,
        columnNumber: 5
    }, this);
}
_s(RestaurantSection, "ucBZUsKsoj3a5zG4FkPsGziKy7E=");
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
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$class$2d$variance$2d$authority$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/class-variance-authority/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/utils.ts [app-client] (ecmascript)");
;
;
;
const buttonVariants = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$class$2d$variance$2d$authority$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["cva"])();
function Button({ className, variant, size, asChild = false, ...props }) {
    const Comp = asChild ? Slot : "button";
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Comp, {
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["cn"])(buttonVariants({
            variant,
            size,
            className
        })),
        ...props
    }, void 0, false, {
        fileName: "[project]/src/components/ui/button.tsx",
        lineNumber: 20,
        columnNumber: 5
    }, this);
}
_c = Button;
;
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
"[project]/src/lib/utils.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "cn",
    ()=>cn
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/clsx/dist/clsx.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$tailwind$2d$merge$2f$dist$2f$bundle$2d$mjs$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/tailwind-merge/dist/bundle-mjs.mjs [app-client] (ecmascript)");
;
;
function cn(...inputs) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$tailwind$2d$merge$2f$dist$2f$bundle$2d$mjs$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["twMerge"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clsx"])(inputs));
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]})(),
"[project]/src/three/RestaurantEngine.ts [app-client] (ecmascript)", ((__turbopack_context__, module, exports) => {

if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=src_08c6-a5j_p1r6._.js.map