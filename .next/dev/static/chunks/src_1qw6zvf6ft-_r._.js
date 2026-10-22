(()=>{"use strict";(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/components/AvailabilityControl.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>AvailabilityControl
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/clsx/dist/clsx.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/threeLib/tables.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/threeLib/time.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
const select = 'h-9 w-full rounded-lg border border-border bg-background px-2 text-sm text-foreground ' + 'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent';
const chip = 'h-8 cursor-pointer rounded-full border px-3 text-xs font-medium transition-colors ' + 'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent';
const chipState = (on)=>on ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background text-foreground hover:bg-soft';
function AvailabilityControl({ range, onChange, freeCount, totalCount, loading }) {
    _s();
    const [open, setOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const rootRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    // Close on outside click / Escape
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AvailabilityControl.useEffect": ()=>{
            if (!open) return;
            const onDown = {
                "AvailabilityControl.useEffect.onDown": (e)=>{
                    if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
                }
            }["AvailabilityControl.useEffect.onDown"];
            const onKey = {
                "AvailabilityControl.useEffect.onKey": (e)=>e.key === 'Escape' && setOpen(false)
            }["AvailabilityControl.useEffect.onKey"];
            document.addEventListener('pointerdown', onDown);
            window.addEventListener('keydown', onKey);
            return ({
                "AvailabilityControl.useEffect": ()=>{
                    document.removeEventListener('pointerdown', onDown);
                    window.removeEventListener('keydown', onKey);
                }
            })["AvailabilityControl.useEffect"];
        }
    }["AvailabilityControl.useEffect"], [
        open
    ]);
    const { date, from, to } = range;
    const today = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["todayInRestaurant"])();
    const tomorrow = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["addDays"])(today, 1);
    // Same rules as the booking page picker
    const latestStart = 22 * 60;
    const fromOptions = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["slots"].filter((s)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mins"])(s) <= latestStart);
    const toOptions = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["slots"].filter((s)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mins"])(s) >= (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mins"])(from) + __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MIN_MINUTES"]);
    function setFrom(next) {
        const nextTo = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mins"])(to) >= (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mins"])(next) + __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MIN_MINUTES"] ? to : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["slots"].find((s)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mins"])(s) >= (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mins"])(next) + __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MIN_MINUTES"]) ?? to;
        onChange({
            date,
            from: next,
            to: nextTo
        });
    }
    const dayLabel = date === today ? 'Today' : date === tomorrow ? 'Tomorrow' : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fmtDate"])(date);
    const summary = `${dayLabel}, ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t12"])(from)} – ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t12"])(to)}`;
    // Green only when something is free; otherwise show the "booked" color
    const dotColor = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hex"])(freeCount > 0 ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["STATUS_COLORS"].available : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["STATUS_COLORS"].reserved);
    return(// Placement is handled by the wrapper in Viewport.tsx
    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        ref: rootRef,
        className: "relative",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                "aria-expanded": open,
                "aria-label": "Choose date and time",
                onClick: ()=>setOpen((o)=>!o),
                className: "flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-card/90 px-3.5 text-xs font-semibold text-foreground shadow-sm backdrop-blur transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])('size-2 shrink-0 rounded-full', loading && 'animate-pulse bg-muted-foreground'),
                        style: {
                            background: loading ? undefined : dotColor
                        }
                    }, void 0, false, {
                        fileName: "[project]/src/components/AvailabilityControl.tsx",
                        lineNumber: 91,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "truncate",
                        children: summary
                    }, void 0, false, {
                        fileName: "[project]/src/components/AvailabilityControl.tsx",
                        lineNumber: 95,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "shrink-0 text-muted-foreground",
                        children: [
                            "· ",
                            freeCount,
                            "/",
                            totalCount,
                            " free"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/AvailabilityControl.tsx",
                        lineNumber: 96,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        "aria-hidden": true,
                        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])('ml-1 shrink-0 transition-transform', open && 'rotate-180'),
                        children: "▾"
                    }, void 0, false, {
                        fileName: "[project]/src/components/AvailabilityControl.tsx",
                        lineNumber: 99,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/AvailabilityControl.tsx",
                lineNumber: 84,
                columnNumber: 7
            }, this),
            open && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                role: "dialog",
                "aria-label": "Table availability",
                className: "absolute left-0 top-full z-20 mt-2 w-80 max-w-[calc(100vw-1.5rem)] rounded-xl border border-border bg-card/95 p-3 text-foreground shadow-lg backdrop-blur",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mb-3 flex items-center justify-between",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-sm font-semibold",
                                children: "Select date & time"
                            }, void 0, false, {
                                fileName: "[project]/src/components/AvailabilityControl.tsx",
                                lineNumber: 112,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                "aria-label": "Close",
                                onClick: ()=>setOpen(false),
                                className: "flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                                children: "✕"
                            }, void 0, false, {
                                fileName: "[project]/src/components/AvailabilityControl.tsx",
                                lineNumber: 113,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/AvailabilityControl.tsx",
                        lineNumber: 111,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mb-3 flex gap-1.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(chip, chipState(date === today)),
                                onClick: ()=>onChange({
                                        ...range,
                                        date: today
                                    }),
                                children: "Today"
                            }, void 0, false, {
                                fileName: "[project]/src/components/AvailabilityControl.tsx",
                                lineNumber: 124,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(chip, chipState(date === tomorrow)),
                                onClick: ()=>onChange({
                                        ...range,
                                        date: tomorrow
                                    }),
                                children: "Tomorrow"
                            }, void 0, false, {
                                fileName: "[project]/src/components/AvailabilityControl.tsx",
                                lineNumber: 127,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                type: "date",
                                "aria-label": "Pick a date",
                                min: today,
                                value: date,
                                onChange: (e)=>e.target.value && onChange({
                                        ...range,
                                        date: e.target.value
                                    }),
                                className: "h-8 min-w-0 flex-1 rounded-lg border border-border bg-background px-2 text-xs text-foreground focus-visible:outline-2 focus-visible:outline-accent"
                            }, void 0, false, {
                                fileName: "[project]/src/components/AvailabilityControl.tsx",
                                lineNumber: 130,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/AvailabilityControl.tsx",
                        lineNumber: 123,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mb-3 grid grid-cols-2 gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "text-xs text-muted-foreground",
                                children: [
                                    "From",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(select, 'mt-1'),
                                        value: from,
                                        onChange: (e)=>setFrom(e.target.value),
                                        children: fromOptions.map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: s,
                                                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t12"])(s)
                                            }, s, false, {
                                                fileName: "[project]/src/components/AvailabilityControl.tsx",
                                                lineNumber: 145,
                                                columnNumber: 19
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/AvailabilityControl.tsx",
                                        lineNumber: 143,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/AvailabilityControl.tsx",
                                lineNumber: 141,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "text-xs text-muted-foreground",
                                children: [
                                    "Until",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(select, 'mt-1'),
                                        value: to,
                                        onChange: (e)=>onChange({
                                                ...range,
                                                to: e.target.value
                                            }),
                                        children: toOptions.map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: s,
                                                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t12"])(s)
                                            }, s, false, {
                                                fileName: "[project]/src/components/AvailabilityControl.tsx",
                                                lineNumber: 153,
                                                columnNumber: 19
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/AvailabilityControl.tsx",
                                        lineNumber: 151,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/AvailabilityControl.tsx",
                                lineNumber: 149,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/AvailabilityControl.tsx",
                        lineNumber: 140,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mb-3 flex flex-wrap gap-1.5",
                        children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PRESETS"].map((p)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                "aria-pressed": from === p.from && to === p.to,
                                title: `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t12"])(p.from)} – ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t12"])(p.to)}`,
                                className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(chip, chipState(from === p.from && to === p.to)),
                                onClick: ()=>onChange({
                                        date,
                                        from: p.from,
                                        to: p.to
                                    }),
                                children: p.label
                            }, p.label, false, {
                                fileName: "[project]/src/components/AvailabilityControl.tsx",
                                lineNumber: 161,
                                columnNumber: 15
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/components/AvailabilityControl.tsx",
                        lineNumber: 159,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center justify-between border-t border-border pt-2 text-xs text-muted-foreground",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "flex items-center gap-1.5",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "size-2.5 rounded-full",
                                                style: {
                                                    background: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hex"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["STATUS_COLORS"].available)
                                                }
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/AvailabilityControl.tsx",
                                                lineNumber: 177,
                                                columnNumber: 17
                                            }, this),
                                            " Free"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/AvailabilityControl.tsx",
                                        lineNumber: 176,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "flex items-center gap-1.5",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "size-2.5 rounded-full",
                                                style: {
                                                    background: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hex"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["STATUS_COLORS"].reserved)
                                                }
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/AvailabilityControl.tsx",
                                                lineNumber: 180,
                                                columnNumber: 17
                                            }, this),
                                            " Booked"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/AvailabilityControl.tsx",
                                        lineNumber: 179,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/AvailabilityControl.tsx",
                                lineNumber: 175,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "font-semibold text-foreground",
                                children: [
                                    freeCount,
                                    " of ",
                                    totalCount,
                                    " free"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/AvailabilityControl.tsx",
                                lineNumber: 183,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/AvailabilityControl.tsx",
                        lineNumber: 174,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/AvailabilityControl.tsx",
                lineNumber: 105,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/AvailabilityControl.tsx",
        lineNumber: 83,
        columnNumber: 5
    }, this));
}
_s(AvailabilityControl, "G2BV1pZrz+1GzCpP8X8+Oinj/0Y=");
_c = AvailabilityControl;
var _c;
__turbopack_context__.k.register(_c, "AvailabilityControl");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/ReserveDialog.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ReserveDialog
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ui/input.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/api.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$Tablemap$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/Tablemap.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/threeLib/time.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
// Same rules as the booking page
const PHONE = /^\+?[0-9]{7,15}$/;
const EMAIL = /^\S+@\S+\.\S+$/;
const EMPTY = {
    first_name: '',
    last_name: '',
    phone_number: '',
    email: '',
    special_requests: ''
};
const primaryBtn = 'h-11 cursor-pointer rounded-xl bg-primary px-5 font-medium text-primary-foreground transition-opacity ' + 'hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 ' + 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';
const ghostBtn = 'h-11 cursor-pointer rounded-xl border border-border bg-background px-5 text-foreground transition-colors ' + 'hover:bg-soft disabled:cursor-not-allowed disabled:opacity-50 ' + 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';
function Row({ k, v }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                className: "text-muted-foreground",
                children: k
            }, void 0, false, {
                fileName: "[project]/src/components/ReserveDialog.tsx",
                lineNumber: 49,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                className: "break-words font-medium",
                children: v
            }, void 0, false, {
                fileName: "[project]/src/components/ReserveDialog.tsx",
                lineNumber: 50,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/ReserveDialog.tsx",
        lineNumber: 48,
        columnNumber: 5
    }, this);
}
_c = Row;
function ReserveDialog({ open, table, range, onClose, onBooked }) {
    _s();
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const titleId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useId"])();
    const [step, setStep] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('form');
    const [f, setF] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(EMPTY);
    const [errors, setErrors] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({});
    const [formError, setFormError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('');
    const [submitting, setSubmitting] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [reference, setReference] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    // Native <dialog>: focus trap and Esc come from the browser. It lives inside the
    // viewport container, so it also shows in fullscreen.
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ReserveDialog.useEffect": ()=>{
            const d = ref.current;
            if (!d) return;
            if (open && !d.open) {
                setStep('form');
                setErrors({});
                setFormError('');
                d.showModal();
            }
            if (!open && d.open) d.close();
        }
    }["ReserveDialog.useEffect"], [
        open
    ]);
    const set = (k)=>(e)=>setF((p)=>({
                    ...p,
                    [k]: e.target.value
                }));
    function validate() {
        const e = {};
        if (!f.first_name.trim()) e.first_name = 'Enter your first name';
        if (!f.last_name.trim()) e.last_name = 'Enter your last name';
        if (!PHONE.test(f.phone_number.trim())) e.phone_number = 'Use 7–15 digits, for example +251911000000';
        if (f.email.trim() && !EMAIL.test(f.email.trim())) e.email = 'That email looks incorrect';
        return e;
    }
    function toConfirm(e) {
        e.preventDefault();
        const found = validate();
        setErrors(found);
        if (Object.keys(found).length === 0) setStep('confirm');
    }
    async function submit() {
        if (!table) return;
        setSubmitting(true);
        setFormError('');
        try {
            // Check 1: ask the server again right now, the list on screen may be stale.
            const fresh = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$Tablemap$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["availabilityPath"])(range));
            const current = fresh.find((t)=>t.table_id === table.backendId);
            if (!current || !current.available || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isFreeFor"])(current, range.from, range.to)) {
                setStep('taken');
                onBooked();
                return;
            }
            // Check 2: the server checks again when saving and answers 409 on a clash.
            const saved = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"])('/reservations', {
                method: 'POST',
                body: JSON.stringify({
                    first_name: f.first_name.trim(),
                    last_name: f.last_name.trim(),
                    phone_number: f.phone_number.trim(),
                    table_id: table.backendId,
                    reservation_date: range.date,
                    start_time: range.from,
                    end_time: range.to,
                    ...f.email.trim() && {
                        email: f.email.trim()
                    },
                    ...f.special_requests.trim() && {
                        special_requests: f.special_requests.trim()
                    }
                })
            });
            setReference(saved.reservation_id);
            setF(EMPTY);
            setStep('done');
            onBooked(); // the table turns red in the 3D view
        } catch (err) {
            if (err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiError"] && err.status === 409) {
                setStep('taken');
                onBooked();
            } else {
                setFormError(err instanceof Error ? err.message : 'Could not book the table. Try again.');
            }
        } finally{
            setSubmitting(false);
        }
    }
    const when = `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fmtDate"])(range.date)} · ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rangeLabel"])(range.from, range.to)}`;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("dialog", {
        ref: ref,
        "aria-labelledby": titleId,
        onClose: onClose,
        onCancel: (e)=>submitting && e.preventDefault(),
        onClick: (e)=>e.target === ref.current && !submitting && onClose(),
        className: "m-auto w-[min(94vw,34rem)] rounded-2xl border border-border bg-card p-0 text-foreground backdrop:bg-black/60",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "max-h-[88dvh] overflow-y-auto p-5 sm:p-6",
            children: [
                table && step === 'form' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            id: titleId,
                            className: "font-serif text-xl font-semibold",
                            children: [
                                "Reserve ",
                                table.name
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ReserveDialog.tsx",
                            lineNumber: 157,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "mt-1 text-sm text-muted-foreground",
                            children: [
                                when,
                                " · seats up to ",
                                table.capacity
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ReserveDialog.tsx",
                            lineNumber: 158,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                            onSubmit: toConfirm,
                            noValidate: true,
                            className: "mt-5 space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "grid gap-4 sm:grid-cols-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Field"], {
                                            label: "First name",
                                            htmlFor: "rd_first",
                                            error: errors.first_name,
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                                id: "rd_first",
                                                autoComplete: "given-name",
                                                value: f.first_name,
                                                onChange: set('first_name'),
                                                "aria-invalid": !!errors.first_name
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/ReserveDialog.tsx",
                                                lineNumber: 163,
                                                columnNumber: 19
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ReserveDialog.tsx",
                                            lineNumber: 162,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Field"], {
                                            label: "Last name",
                                            htmlFor: "rd_last",
                                            error: errors.last_name,
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                                id: "rd_last",
                                                autoComplete: "family-name",
                                                value: f.last_name,
                                                onChange: set('last_name'),
                                                "aria-invalid": !!errors.last_name
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/ReserveDialog.tsx",
                                                lineNumber: 166,
                                                columnNumber: 19
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ReserveDialog.tsx",
                                            lineNumber: 165,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Field"], {
                                            label: "Phone",
                                            htmlFor: "rd_phone",
                                            error: errors.phone_number,
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                                id: "rd_phone",
                                                type: "tel",
                                                autoComplete: "tel",
                                                placeholder: "+251911000000",
                                                value: f.phone_number,
                                                onChange: set('phone_number'),
                                                "aria-invalid": !!errors.phone_number
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/ReserveDialog.tsx",
                                                lineNumber: 169,
                                                columnNumber: 19
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ReserveDialog.tsx",
                                            lineNumber: 168,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Field"], {
                                            label: "Email (optional)",
                                            htmlFor: "rd_email",
                                            error: errors.email,
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                                id: "rd_email",
                                                type: "email",
                                                autoComplete: "email",
                                                placeholder: "you@example.com",
                                                value: f.email,
                                                onChange: set('email'),
                                                "aria-invalid": !!errors.email
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/ReserveDialog.tsx",
                                                lineNumber: 172,
                                                columnNumber: 19
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ReserveDialog.tsx",
                                            lineNumber: 171,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/ReserveDialog.tsx",
                                    lineNumber: 161,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Field"], {
                                    label: "Special requests (optional)",
                                    htmlFor: "rd_notes",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                        id: "rd_notes",
                                        placeholder: "Allergies, occasion, high chair…",
                                        value: f.special_requests,
                                        onChange: set('special_requests')
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/ReserveDialog.tsx",
                                        lineNumber: 176,
                                        columnNumber: 17
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ReserveDialog.tsx",
                                    lineNumber: 175,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex justify-end gap-3 pt-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            className: ghostBtn,
                                            onClick: onClose,
                                            children: "Cancel"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ReserveDialog.tsx",
                                            lineNumber: 180,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "submit",
                                            className: primaryBtn,
                                            children: "Continue"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/ReserveDialog.tsx",
                                            lineNumber: 181,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/ReserveDialog.tsx",
                                    lineNumber: 179,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ReserveDialog.tsx",
                            lineNumber: 160,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/ReserveDialog.tsx",
                    lineNumber: 156,
                    columnNumber: 11
                }, this),
                table && step === 'confirm' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            id: titleId,
                            className: "font-serif text-xl font-semibold",
                            children: "Confirm your reservation?"
                        }, void 0, false, {
                            fileName: "[project]/src/components/ReserveDialog.tsx",
                            lineNumber: 189,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "mt-1 text-sm text-muted-foreground",
                            children: "Please check the details before you confirm."
                        }, void 0, false, {
                            fileName: "[project]/src/components/ReserveDialog.tsx",
                            lineNumber: 190,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                            className: "mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-xl bg-soft p-4 text-sm",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Row, {
                                    k: "Table",
                                    v: table.name
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ReserveDialog.tsx",
                                    lineNumber: 193,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Row, {
                                    k: "Date",
                                    v: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fmtDate"])(range.date)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ReserveDialog.tsx",
                                    lineNumber: 194,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Row, {
                                    k: "Time",
                                    v: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rangeLabel"])(range.from, range.to)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ReserveDialog.tsx",
                                    lineNumber: 195,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Row, {
                                    k: "Name",
                                    v: `${f.first_name.trim()} ${f.last_name.trim()}`
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ReserveDialog.tsx",
                                    lineNumber: 196,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Row, {
                                    k: "Phone",
                                    v: f.phone_number.trim()
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ReserveDialog.tsx",
                                    lineNumber: 197,
                                    columnNumber: 15
                                }, this),
                                f.email.trim() && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Row, {
                                    k: "Email",
                                    v: f.email.trim()
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ReserveDialog.tsx",
                                    lineNumber: 198,
                                    columnNumber: 34
                                }, this),
                                f.special_requests.trim() && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Row, {
                                    k: "Requests",
                                    v: f.special_requests.trim()
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ReserveDialog.tsx",
                                    lineNumber: 199,
                                    columnNumber: 45
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ReserveDialog.tsx",
                            lineNumber: 192,
                            columnNumber: 13
                        }, this),
                        formError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            role: "alert",
                            className: "mt-4 rounded-xl bg-danger/15 px-4 py-3 text-sm text-danger",
                            children: formError
                        }, void 0, false, {
                            fileName: "[project]/src/components/ReserveDialog.tsx",
                            lineNumber: 203,
                            columnNumber: 15
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "mt-5 flex justify-end gap-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    className: ghostBtn,
                                    disabled: submitting,
                                    onClick: ()=>setStep('form'),
                                    children: "Go back"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ReserveDialog.tsx",
                                    lineNumber: 207,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    className: primaryBtn,
                                    disabled: submitting,
                                    onClick: submit,
                                    children: submitting ? 'Booking…' : 'Confirm reservation'
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ReserveDialog.tsx",
                                    lineNumber: 208,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ReserveDialog.tsx",
                            lineNumber: 206,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/ReserveDialog.tsx",
                    lineNumber: 188,
                    columnNumber: 11
                }, this),
                table && step === 'done' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    role: "status",
                    className: "text-center",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            "aria-hidden": true,
                            className: "mx-auto mb-4 grid size-14 place-items-center rounded-full bg-success text-2xl text-on-status",
                            children: "✓"
                        }, void 0, false, {
                            fileName: "[project]/src/components/ReserveDialog.tsx",
                            lineNumber: 217,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            id: titleId,
                            className: "font-serif text-2xl font-semibold",
                            children: "You're booked!"
                        }, void 0, false, {
                            fileName: "[project]/src/components/ReserveDialog.tsx",
                            lineNumber: 218,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "mt-1 text-muted-foreground",
                            children: "Keep your reference handy when you arrive."
                        }, void 0, false, {
                            fileName: "[project]/src/components/ReserveDialog.tsx",
                            lineNumber: 219,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                            className: "mx-auto my-6 grid max-w-xs grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-left text-sm",
                            children: [
                                reference !== null && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Row, {
                                    k: "Reference",
                                    v: `#${reference}`
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ReserveDialog.tsx",
                                    lineNumber: 221,
                                    columnNumber: 38
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Row, {
                                    k: "Table",
                                    v: table.name
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ReserveDialog.tsx",
                                    lineNumber: 222,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Row, {
                                    k: "Date",
                                    v: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fmtDate"])(range.date)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ReserveDialog.tsx",
                                    lineNumber: 223,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Row, {
                                    k: "Time",
                                    v: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rangeLabel"])(range.from, range.to)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/ReserveDialog.tsx",
                                    lineNumber: 224,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ReserveDialog.tsx",
                            lineNumber: 220,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            className: `${primaryBtn} w-full`,
                            onClick: onClose,
                            children: "Done"
                        }, void 0, false, {
                            fileName: "[project]/src/components/ReserveDialog.tsx",
                            lineNumber: 226,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/ReserveDialog.tsx",
                    lineNumber: 216,
                    columnNumber: 11
                }, this),
                table && step === 'taken' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    role: "alert",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            id: titleId,
                            className: "font-serif text-xl font-semibold",
                            children: "That table was just taken"
                        }, void 0, false, {
                            fileName: "[project]/src/components/ReserveDialog.tsx",
                            lineNumber: 232,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "mt-2 text-muted-foreground",
                            children: [
                                "Someone booked ",
                                table.name,
                                " for part of those times. Pick another table or change the time."
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/ReserveDialog.tsx",
                            lineNumber: 233,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "mt-5 flex justify-end",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: primaryBtn,
                                onClick: onClose,
                                children: "Choose another table"
                            }, void 0, false, {
                                fileName: "[project]/src/components/ReserveDialog.tsx",
                                lineNumber: 237,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/components/ReserveDialog.tsx",
                            lineNumber: 236,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/ReserveDialog.tsx",
                    lineNumber: 231,
                    columnNumber: 11
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/components/ReserveDialog.tsx",
            lineNumber: 154,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/ReserveDialog.tsx",
        lineNumber: 146,
        columnNumber: 5
    }, this);
}
_s(ReserveDialog, "OD1XKDwKYt5qTqXcSqve0CJfVcU=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useId"]
    ];
});
_c1 = ReserveDialog;
var _c, _c1;
__turbopack_context__.k.register(_c, "Row");
__turbopack_context__.k.register(_c1, "ReserveDialog");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/Viewport.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Viewport
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$RestaurantEngine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/RestaurantEngine.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$AvailabilityControl$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/AvailabilityControl.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
const toolBtn = 'flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-line bg-card/90 p-0 ' + 'text-foreground shadow-sm backdrop-blur transition-colors hover:border-primary ' + 'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line';
const activeBtn = '!border-primary !bg-primary !text-primary-foreground';
const HINT_KEY = 'availabilityHintSeen';
function Viewport({ view, markers, onPick, onResetView, onViewChange, range, onRangeChange, freeCount, totalCount, loading, children }) {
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
    const [showHint, setShowHint] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false); // starts hidden to avoid SSR mismatch
    const expanded = isFullscreen || isFakeFullscreen;
    const isPlan = view === 'plan';
    // Show the "select date & time" hint only until the user has interacted once
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Viewport.useEffect": ()=>{
            try {
                if (!localStorage.getItem(HINT_KEY)) setShowHint(true);
            } catch  {
                setShowHint(true);
            }
        }
    }["Viewport.useEffect"], []);
    const dismissHint = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "Viewport.useCallback[dismissHint]": ()=>{
            setShowHint(false);
            try {
                localStorage.setItem(HINT_KEY, '1');
            } catch  {
            /* ignore */ }
        }
    }["Viewport.useCallback[dismissHint]"], []);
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
                className: "absolute inset-0 block h-full w-full select-none rounded-2xl outline-none"
            }, void 0, false, {
                fileName: "[project]/src/components/Viewport.tsx",
                lineNumber: 161,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "absolute left-3 right-16 top-3 z-10 pt-[env(safe-area-inset-top)] sm:right-auto",
                onClickCapture: dismissHint,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "relative w-fit",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$AvailabilityControl$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                            range: range,
                            onChange: onRangeChange,
                            freeCount: freeCount,
                            totalCount: totalCount,
                            loading: loading
                        }, void 0, false, {
                            fileName: "[project]/src/components/Viewport.tsx",
                            lineNumber: 172,
                            columnNumber: 11
                        }, this),
                        showHint && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "pointer-events-none absolute left-6 top-full mt-2 animate-bounce",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "absolute -top-1 left-4 h-2.5 w-2.5 rotate-45 bg-primary"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Viewport.tsx",
                                    lineNumber: 183,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "relative block whitespace-nowrap rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-md",
                                    children: "Select your date & time here"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Viewport.tsx",
                                    lineNumber: 184,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/Viewport.tsx",
                            lineNumber: 181,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/Viewport.tsx",
                    lineNumber: 171,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/Viewport.tsx",
                lineNumber: 167,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "pointer-events-none absolute bottom-3 left-3 z-10 pb-[env(safe-area-inset-bottom)]",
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
                                lineNumber: 196,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "absolute bottom-0 left-1/2 h-3 w-0.5 -translate-x-1/2 rounded-full bg-foreground/30"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Viewport.tsx",
                                lineNumber: 197,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Viewport.tsx",
                        lineNumber: 195,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/components/Viewport.tsx",
                    lineNumber: 194,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/Viewport.tsx",
                lineNumber: 193,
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
                        lineNumber: 204,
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
                        lineNumber: 214,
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
                        lineNumber: 226,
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
                        lineNumber: 230,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Viewport.tsx",
                lineNumber: 203,
                columnNumber: 7
            }, this),
            children
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Viewport.tsx",
        lineNumber: 155,
        columnNumber: 5
    }, this);
}
_s(Viewport, "qB9Mtrk9oMUjrS6uGpLEgW0oiRs=");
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
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Viewport$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Viewport.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ReserveDialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ReserveDialog.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$use$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/hooks/use-api.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$Tablemap$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/Tablemap.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/threeLib/tables.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/threeLib/time.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
;
function RestaurantSection() {
    _s();
    const [view, setView] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('3d');
    const [range, setRange] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "RestaurantSection.useState": ()=>({
                date: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["todayInRestaurant"])(),
                from: '19:00',
                to: '21:00'
            })
    }["RestaurantSection.useState"]);
    const [pickedId, setPickedId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null); // 3D layout id
    const [notice, setNotice] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('');
    // Real availability from the backend, for the chosen date and time range
    const { data, error, loading, reload } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$use$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useApi"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$Tablemap$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["availabilityPath"])(range));
    // Keep showing the previous result while the next one loads, so colours don't flicker
    const [tables, setTables] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "RestaurantSection.useEffect": ()=>{
            if (data) setTables(data);
        }
    }["RestaurantSection.useEffect"], [
        data
    ]);
    const byBackendId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "RestaurantSection.useMemo[byBackendId]": ()=>new Map((tables ?? []).map({
                "RestaurantSection.useMemo[byBackendId]": (t)=>[
                        t.table_id,
                        t
                    ]
            }["RestaurantSection.useMemo[byBackendId]"]))
    }["RestaurantSection.useMemo[byBackendId]"], [
        tables
    ]);
    const markers = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "RestaurantSection.useMemo[markers]": ()=>{
            const out = {};
            if (!tables) return out;
            for (const t of __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TABLES"]){
                const bt = byBackendId.get((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$Tablemap$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toBackendId"])(t.id));
                out[t.id] = t.id === pickedId ? 'selected' : !bt || bt.status !== 'available' ? 'occupied' // not in the backend, or switched off by the restaurant
                 : bt.available ? 'available' : 'reserved';
            }
            return out;
        }
    }["RestaurantSection.useMemo[markers]"], [
        tables,
        byBackendId,
        pickedId
    ]);
    const freeCount = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TABLES"].filter((t)=>byBackendId.get((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$Tablemap$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toBackendId"])(t.id))?.available).length;
    const pickedBackend = pickedId === null ? undefined : byBackendId.get((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$Tablemap$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toBackendId"])(pickedId));
    const reserveTable = pickedBackend ? {
        backendId: pickedBackend.table_id,
        name: pickedBackend.name,
        capacity: pickedBackend.seating_capacity
    } : null;
    function handlePick(id) {
        if (id === null) return;
        if (!tables) {
            setNotice('Availability is still loading. Try again in a moment.');
            return;
        }
        const bt = byBackendId.get((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$Tablemap$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toBackendId"])(id));
        if (!bt || !bt.available) {
            setNotice(`${bt?.name ?? `Table ${id}`} isn't available ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$time$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rangeLabel"])(range.from, range.to)}. Pick another table or time.`);
            return;
        }
        setNotice('');
        setPickedId(id);
    }
    // Hide the notice by itself
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "RestaurantSection.useEffect": ()=>{
            if (!notice) return;
            const t = setTimeout({
                "RestaurantSection.useEffect.t": ()=>setNotice('')
            }["RestaurantSection.useEffect.t"], 4500);
            return ({
                "RestaurantSection.useEffect": ()=>clearTimeout(t)
            })["RestaurantSection.useEffect"];
        }
    }["RestaurantSection.useEffect"], [
        notice
    ]);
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
                        lineNumber: 80,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-3 text-base opacity-70",
                        children: "Pick a time, then click a green table to reserve it."
                    }, void 0, false, {
                        fileName: "[project]/src/components/home/RestaurantSection.tsx",
                        lineNumber: 81,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/home/RestaurantSection.tsx",
                lineNumber: 79,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "h-[70vh] min-h-[520px] w-full overflow-hidden bg-black shadow-xl",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Viewport$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                    view: view,
                    markers: markers,
                    onPick: handlePick,
                    onResetView: ()=>setView('3d'),
                    onViewChange: setView,
                    range: range,
                    onRangeChange: (r)=>{
                        setRange(r);
                        setNotice('');
                    },
                    freeCount: freeCount,
                    totalCount: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TABLES"].length,
                    loading: loading,
                    children: [
                        (notice || error && !tables) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            role: "status",
                            className: "absolute left-1/2 top-3 z-20 w-[min(92%,26rem)] -translate-x-1/2 rounded-xl border border-border bg-card/95 px-4 py-2.5 text-center text-sm text-foreground shadow-lg backdrop-blur",
                            children: notice || /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                children: [
                                    "Couldn't load availability.",
                                    ' ',
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: "font-semibold underline",
                                        onClick: reload,
                                        children: "Try again"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/home/RestaurantSection.tsx",
                                        lineNumber: 111,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/home/RestaurantSection.tsx",
                                lineNumber: 109,
                                columnNumber: 17
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/components/home/RestaurantSection.tsx",
                            lineNumber: 104,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ReserveDialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                            open: pickedId !== null && reserveTable !== null,
                            table: reserveTable,
                            range: range,
                            onClose: ()=>setPickedId(null),
                            onBooked: reload
                        }, void 0, false, {
                            fileName: "[project]/src/components/home/RestaurantSection.tsx",
                            lineNumber: 119,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/home/RestaurantSection.tsx",
                    lineNumber: 88,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/home/RestaurantSection.tsx",
                lineNumber: 87,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/home/RestaurantSection.tsx",
        lineNumber: 78,
        columnNumber: 5
    }, this);
}
_s(RestaurantSection, "L9hken1/gJfr9P+sZ9FLmlLdAAU=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$use$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useApi"]
    ];
});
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
"[project]/src/hooks/use-api.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useApi",
    ()=>useApi
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/api.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
function useApi(path) {
    _s();
    const [tick, setTick] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const [res, setRes] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useApi.useEffect": ()=>{
            let live = true;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"])(path).then({
                "useApi.useEffect": (data)=>live && setRes({
                        path,
                        data,
                        error: null
                    })
            }["useApi.useEffect"]).catch({
                "useApi.useEffect": (e)=>live && setRes({
                        path,
                        data: null,
                        error: e.message
                    })
            }["useApi.useEffect"]);
            return ({
                "useApi.useEffect": ()=>{
                    live = false;
                }
            })["useApi.useEffect"];
        }
    }["useApi.useEffect"], [
        path,
        tick
    ]);
    const ready = res?.path === path;
    return {
        data: ready ? res.data : null,
        error: ready ? res.error : null,
        loading: !ready,
        reload: ()=>setTick((t)=>t + 1)
    };
}
_s(useApi, "yiDw7lmf4dbmhYeJEXpwj4cnClg=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/Tablemap.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "LAYOUT_TO_BACKEND",
    ()=>LAYOUT_TO_BACKEND,
    "availabilityPath",
    ()=>availabilityPath,
    "toBackendId",
    ()=>toBackendId
]);
const LAYOUT_TO_BACKEND = {};
const toBackendId = (layoutId)=>LAYOUT_TO_BACKEND[layoutId] ?? layoutId;
const availabilityPath = (r)=>`/tables/availability?${new URLSearchParams({
        date: r.date,
        start_time: r.from,
        end_time: r.to
    })}`;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/api.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ApiError",
    ()=>ApiError,
    "api",
    ()=>api
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
// The only place that talks to the backend. Components never call fetch directly.
const BASE = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
class ApiError extends Error {
    status;
    retryAfter;
    constructor(status, message, retryAfter){
        super(message);
        this.status = status;
        this.retryAfter = retryAfter;
    }
}
async function api(path, options = {}) {
    let res;
    try {
        res = await fetch(`${BASE}${path}`, {
            ...options,
            credentials: "include",
            headers: options.body ? {
                "Content-Type": "application/json"
            } : undefined
        });
    } catch  {
        throw new ApiError(0, "Can't reach the server. Check that the backend is running.");
    }
    const text = await res.text();
    let data = null;
    if (text) {
        try {
            data = JSON.parse(text);
        } catch  {
            data = null;
        }
    }
    if (!res.ok) {
        const m = data?.message;
        const header = Number(res.headers.get("Retry-After"));
        throw new ApiError(res.status, (Array.isArray(m) ? m.join(", ") : m) ?? "Something went wrong", Number.isFinite(header) && header > 0 ? header : undefined);
    }
    return data;
}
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
"[project]/src/lib/threeLib/time.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Display helpers for time ranges. Pure functions, safe on server and client.
__turbopack_context__.s([
    "MIN_MINUTES",
    ()=>MIN_MINUTES,
    "PRESETS",
    ()=>PRESETS,
    "addDays",
    ()=>addDays,
    "fmtDate",
    ()=>fmtDate,
    "isFreeFor",
    ()=>isFreeFor,
    "mins",
    ()=>mins,
    "overlaps",
    ()=>overlaps,
    "rangeLabel",
    ()=>rangeLabel,
    "slots",
    ()=>slots,
    "t12",
    ()=>t12,
    "todayInRestaurant",
    ()=>todayInRestaurant
]);
const MIN_MINUTES = 60;
const slots = Array.from({
    length: 25
}, (_, i)=>{
    const m = 660 + i * 30;
    return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
});
const PRESETS = [
    {
        label: "Lunch",
        from: "12:00",
        to: "15:00"
    },
    {
        label: "Afternoon",
        from: "15:00",
        to: "19:00"
    },
    {
        label: "Dinner",
        from: "19:00",
        to: "22:00"
    }
];
const mins = (t)=>Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
function t12(t) {
    const h24 = Number(t.slice(0, 2));
    const h = h24 % 12 || 12;
    return `${h}:${t.slice(3)} ${h24 < 12 ? "AM" : "PM"}`;
}
const rangeLabel = (from, to)=>`${t12(from)} – ${t12(to)}`;
const overlaps = (aFrom, aTo, bFrom, bTo)=>aFrom < bTo && bFrom < aTo;
const isFreeFor = (t, from, to)=>t.status === "available" && !t.booked_ranges.some((b)=>overlaps(from, to, b.start, b.end));
const DAYS = [
    "Sun",
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat"
];
const MONTHS = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec"
];
function fmtDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    if (!y || !m || !d) return iso;
    const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    return `${DAYS[day]} ${d} ${MONTHS[m - 1]}`;
}
function todayInRestaurant() {
    return new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
}
function addDays(iso, n) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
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
"[project]/src/three/RestaurantEngine.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "RestaurantEngine",
    ()=>RestaurantEngine
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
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
// ---------- Floor plan framing (TUNE THESE) ----------
// Half-width (x) and half-depth (z) of everything the 2D view must show,
// and the z coordinate of its centre. The camera height is computed from these
// and the canvas aspect ratio, so the whole area fits on phones and desktops.
// Still cut off?  -> increase PLAN_HALF_W / PLAN_HALF_D.
// Room too small on screen? -> decrease them.
// Room too high or low on screen?  -> change PLAN_CZ (bigger = room moves up).
const PLAN_HALF_W = 12;
const PLAN_HALF_D = 13.5;
const PLAN_CZ = 3.5;
const PLAN_MARGIN = 1.06;
// Azimuth used in plan view. 0 = room edges line up with the screen edges.
// If the room is straight but rotated/upside-down, try Math.PI, Math.PI / 2 or -Math.PI / 2.
const PLAN_AZIMUTH = 0;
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
    mode;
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
        this.mode = '3d';
        this.down = null;
        this.frame = 0;
        this.resize = ()=>{
            const el = this.canvas.parentElement ?? this.canvas;
            const { width, height } = el.getBoundingClientRect();
            if (!width || !height) return;
            this.renderer.setSize(width, height, false);
            this.camera.aspect = width / height;
            this.camera.updateProjectionMatrix();
            // Refit the floor plan when the canvas changes size (fullscreen, phone rotation).
            if (this.mode === 'plan') this.goal = this.planPosition();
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
                if (this.camera.position.distanceTo(this.goal) < 0.05) {
                    // Snap exactly, so no leftover offset decides the angle.
                    this.camera.position.copy(this.goal);
                    this.goal = null;
                    if (this.mode === 'plan') {
                        // Lock the azimuth: room edges line up with the screen edges.
                        this.controls.minAzimuthAngle = PLAN_AZIMUTH;
                        this.controls.maxAzimuthAngle = PLAN_AZIMUTH;
                    }
                }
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
        this.scene.background = null;
        this.renderer.setClearColor(0x000000, 0);
        this.camera.position.copy(HOME);
        this.controls = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$controls$2f$OrbitControls$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["OrbitControls"](this.camera, canvas);
        this.controls.enableDamping = false;
        // [ROOM CHANGE 3] orbit around the room centre (was 0, 0, 0)
        this.controls.target.set(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].cx, 0, 0);
        this.controls.maxPolarAngle = 1.5;
        this.controls.minDistance = 8;
        this.controls.maxDistance = 70; // was 45: narrow screens need a higher plan camera
        this.addLights();
        const M = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createMaterials"])();
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildEnvironment"])(this.scene, M);
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$tables$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TABLES"].forEach((t)=>this.tables.set(t.id, (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$furniture$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildTable"])(t, M, this.scene)));
        // Dev helper: shows the real extents of everything built, to help tune PLAN_* above.
        if ("TURBOPACK compile-time truthy", 1) {
            const box = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Box3"]().setFromObject(this.scene);
            console.log('[RestaurantEngine] scene bounds', {
                min: box.min.toArray().map((n)=>+n.toFixed(1)),
                max: box.max.toArray().map((n)=>+n.toFixed(1))
            });
        }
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
        if (this.mode === 'plan') return; // plan view stays straight
        this.goal = null; // cancel any camera animation in progress
        const offset = this.camera.position.clone().sub(this.controls.target);
        offset.applyAxisAngle(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](0, 1, 0), -deg * Math.PI / 180);
        this.camera.position.copy(this.controls.target).add(offset);
    }
    setAutoRotate(on) {
        if (this.mode === 'plan') on = false;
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
        this.mode = mode;
        // Look at the middle of the area being framed (plan) or the room centre (3D).
        this.controls.target.set(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].cx, 0, plan ? PLAN_CZ : 0);
        this.goal = plan ? this.planPosition() : HOME.clone();
        this.controls.enableRotate = !plan;
        // Unlock rotation while travelling; the straight-on lock is applied on arrival.
        this.controls.minAzimuthAngle = -Infinity;
        this.controls.maxAzimuthAngle = Infinity;
        if (plan) this.controls.autoRotate = false;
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
    // ---------- Internals ----------
    /** Camera position straight above PLAN_CZ, high enough to fit the whole area at the current aspect. */ planPosition() {
        const t = Math.tan(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MathUtils"].degToRad(this.camera.fov / 2));
        const fitDepth = PLAN_HALF_D / t;
        const fitWidth = PLAN_HALF_W / (t * this.camera.aspect);
        const height = Math.max(fitDepth, fitWidth) * PLAN_MARGIN;
        // Small deliberate z offset: the camera sits on the +z side of the target, which is azimuth 0.
        // Rotate it around the target if a different PLAN_AZIMUTH is chosen.
        const offset = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](0, 0, 0.5).applyAxisAngle(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](0, 1, 0), PLAN_AZIMUTH);
        return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$threeLib$2f$room$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROOM"].cx + offset.x, height, PLAN_CZ + offset.z);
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
"[project]/src/three/environments/bakeryCase.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildBakeryCase",
    ()=>buildBakeryCase
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/builders.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/materials.ts [app-client] (ecmascript)");
;
;
;
// ---------- small helpers (private copies so this file stands alone) ----------
const SANS = '"Helvetica Neue", Arial, sans-serif';
function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
}
function canvasMaterial(canvas, transparent = true) {
    const tex = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](canvas);
    tex.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
    tex.anisotropy = 8;
    return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        map: tex,
        transparent
    });
}
/** Black label with white text. Pass a price for the two-line pastry tags. */ function makeTagCanvas(name, price) {
    const c = makeCanvas(256, 96);
    const ctx = c.getContext('2d');
    if (!ctx) return c;
    ctx.fillStyle = '#0d0d0f';
    ctx.fillRect(0, 0, 256, 96);
    ctx.fillStyle = '#f4efe6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let size = price ? 36 : 30;
    ctx.font = `600 ${size}px ${SANS}`;
    while(ctx.measureText(name).width > 224 && size > 14){
        size -= 2;
        ctx.font = `600 ${size}px ${SANS}`;
    }
    if (price) {
        ctx.fillText(name, 128, 30);
        ctx.font = `700 32px ${SANS}`;
        ctx.fillText(price, 128, 70);
    } else {
        ctx.fillText(name, 128, 48);
    }
    return c;
}
function buildBakeryCase(barRoot, deps) {
    const { M, TOP, brass, bean, pot, leaf, leafLight, walnutPlain, pointLight } = deps;
    const { box, cyl } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeBuilders"])(barRoot);
    const px = -1.6;
    const pz = -5.7;
    const frame = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x0c0c0e, {
        roughness: 0.35,
        metalness: 0.55
    });
    const ledWarm = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        color: 0xffd7a0
    });
    const steel = M.chrome;
    const paperWhite = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xf6f3ec, {
        roughness: 0.95
    });
    const tagBlack = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x0d0d0f, {
        roughness: 0.6
    });
    // tray surface height of each shelf: bottom, middle, top
    const ty = [
        TOP + 0.062,
        TOP + 0.372,
        TOP + 0.682
    ];
    const roofTop = TOP + 1.03;
    // black plinth + roof
    box(1.96, 0.05, 0.66, frame, px, TOP + 0.025, pz);
    box(1.98, 0.05, 0.68, frame, px, TOP + 1.005, pz);
    // corner posts
    for (const sx of [
        -0.96,
        0.96
    ]){
        for (const sz of [
            -0.31,
            0.31
        ]){
            box(0.05, 0.93, 0.05, frame, px + sx, TOP + 0.515, pz + sz);
        }
    }
    // glass: front, back, both sides
    box(1.9, 0.93, 0.008, M.glass, px, TOP + 0.515, pz + 0.31);
    box(1.9, 0.93, 0.008, M.glass, px, TOP + 0.515, pz - 0.31);
    box(0.008, 0.93, 0.6, M.glass, px - 0.96, TOP + 0.515, pz);
    box(0.008, 0.93, 0.6, M.glass, px + 0.96, TOP + 0.515, pz);
    // glowing strips under the roof
    box(1.8, 0.008, 0.02, ledWarm, px, TOP + 0.968, pz + 0.25);
    box(1.8, 0.008, 0.02, ledWarm, px, TOP + 0.968, pz - 0.25);
    // shelves: glass + black front rail + LED strips + two steel trays with white paper
    const trayCx = [
        px - 0.46,
        px + 0.46
    ];
    ty.forEach((y, i)=>{
        if (i > 0) {
            box(1.88, 0.012, 0.58, M.glass, px, y - 0.018, pz);
            box(1.92, 0.035, 0.03, frame, px, y - 0.035, pz + 0.3);
            box(1.8, 0.008, 0.02, ledWarm, px, y - 0.062, pz + 0.25);
            box(1.8, 0.008, 0.02, ledWarm, px, y - 0.062, pz - 0.25);
        }
        for (const cx of trayCx){
            box(0.86, 0.012, 0.46, steel, cx, y - 0.006, pz);
            box(0.8, 0.004, 0.4, paperWhite, cx, y + 0.002, pz);
        }
    });
    // ---------- pastry materials ----------
    const unitSphere = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SphereGeometry"](1, 16, 10);
    const unitDome = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SphereGeometry"](1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    const croA = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xd48a35, {
        roughness: 0.35
    });
    const croB = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xa8601f, {
        roughness: 0.4
    });
    const croC = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xe5a850, {
        roughness: 0.3
    });
    const croDark = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x7a4119, {
        roughness: 0.4
    });
    const chocMat = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x2a130a, {
        roughness: 0.4
    });
    const paperMat = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xeee3cb, {
        roughness: 0.9
    });
    const pleatMat = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xcdbb98, {
        roughness: 0.9
    });
    const topBlue = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xe9d3a4, {
        roughness: 0.8
    });
    const crumbWhite = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xf8efd9, {
        roughness: 0.7
    });
    const crumbCream = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xf0dcae, {
        roughness: 0.7
    });
    const berry = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x2f3470, {
        roughness: 0.35
    });
    const topVanilla = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xc88b45, {
        roughness: 0.8
    });
    const crumbTan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xdcae6a, {
        roughness: 0.75
    });
    const crumbLight = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xe9c98c, {
        roughness: 0.75
    });
    const rollDough = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xe9c58c, {
        roughness: 0.6
    });
    const rollSwirl = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xa25a28, {
        roughness: 0.45
    });
    const rollSwirl2 = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xe6bb78, {
        roughness: 0.55
    });
    const glazeWhite = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xf7f1e4, {
        roughness: 0.25
    });
    const danishGold = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xd99a3c, {
        roughness: 0.3
    });
    const cheeseMat = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xf0d98a, {
        roughness: 0.35
    });
    const mkGroup = (x, y, z, ry = 0, s = 1)=>{
        const g = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
        g.position.set(x, y, z);
        g.rotation.y = ry;
        g.scale.setScalar(s);
        barRoot.add(g);
        return g;
    };
    const part = (g, geo, material, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0)=>{
        const m = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](geo, material);
        m.position.set(x, y, z);
        m.scale.set(sx, sy, sz);
        m.rotation.y = ry;
        m.castShadow = true;
        g.add(m);
        return m;
    };
    // ---------- croissant ----------
    const croissantAt = (x, y, z, ry = 0, s = 1)=>{
        const g = mkGroup(x, y, z, ry, s);
        const N = 13;
        const span = 1.1;
        const R = 0.09;
        const mats = [
            croA,
            croB,
            croC
        ];
        for(let i = 0; i < N; i++){
            const t = -span + 2 * span * i / (N - 1);
            const prof = Math.cos(t / span * (Math.PI / 2));
            const k = 0.3 + 0.7 * Math.pow(prof, 0.8);
            const h = 0.03 * k + 0.008;
            part(g, unitSphere, mats[i % 3], R * Math.sin(t), h, R * (1 - Math.cos(t)), 0.017, h, 0.04 * k + 0.006, -t);
        }
        return g;
    };
    // ---------- pain au chocolat ----------
    const painAt = (x, y, z, ry = 0, s = 1)=>{
        const g = mkGroup(x, y, z, ry, s);
        const N = 9;
        const mats = [
            croB,
            croA,
            croDark
        ];
        for(let i = 0; i < N; i++){
            const u = -1 + 2 * i / (N - 1);
            const k = 0.75 + 0.25 * Math.cos(u * Math.PI / 2);
            const h = 0.042 * k;
            part(g, unitSphere, mats[i % 3], u * 0.1, h, 0, 0.02, h, 0.052 * k);
        }
        // chocolate peeking out of both ends
        for (const sx of [
            -1,
            1
        ]){
            part(g, unitSphere, chocMat, sx * 0.118, 0.034, 0, 0.012, 0.022, 0.03);
        }
        // glossy top ridge
        part(g, unitSphere, croC, 0, 0.05, 0, 0.1, 0.012, 0.03);
        return g;
    };
    // ---------- muffin (blueberry crumble / vanilla crumble) ----------
    const muffinAt = (x, y, z, kind, s = 1)=>{
        const g = mkGroup(x, y, z, 0, s);
        part(g, new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CylinderGeometry"](0.058, 0.04, 0.07, 20), paperMat, 0, 0.035, 0);
        // pleats on the paper liner (leaning outward with the cone)
        for(let i = 0; i < 18; i++){
            const a = i / 18 * Math.PI * 2;
            const m = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["BoxGeometry"](0.006, 0.068, 0.006), pleatMat);
            m.rotation.order = 'YXZ';
            m.rotation.set(0, -a, -0.25);
            m.position.set(Math.cos(a) * 0.0495, 0.035, Math.sin(a) * 0.0495);
            g.add(m);
        }
        const topMat = kind === 'blueberry' ? topBlue : topVanilla;
        const crumbs = kind === 'blueberry' ? [
            crumbWhite,
            crumbCream
        ] : [
            crumbTan,
            crumbLight
        ];
        // mushroom top
        part(g, unitSphere, topMat, 0, 0.07, 0, 0.082, 0.03, 0.082);
        part(g, unitDome, topMat, 0, 0.072, 0, 0.068, 0.055, 0.068);
        // crumble spread on a golden-angle disc
        const C = kind === 'blueberry' ? 26 : 34;
        for(let i = 0; i < C; i++){
            const a = i * 2.4;
            const rr = Math.sqrt((i + 0.5) / C) * 0.066;
            const yy = 0.072 + Math.sqrt(Math.max(0, 1 - Math.pow(rr / 0.068, 2))) * 0.055;
            const sz = 0.012 + i % 3 * 0.003;
            part(g, unitSphere, crumbs[i % 2], Math.cos(a) * rr, yy, Math.sin(a) * rr, sz, 0.009, sz);
        }
        if (kind === 'blueberry') {
            for(let i = 0; i < 6; i++){
                const a = i * 1.1 + 0.3;
                const rr = 0.018 + i % 3 * 0.016;
                const yy = 0.072 + Math.sqrt(Math.max(0, 1 - Math.pow(rr / 0.068, 2))) * 0.055;
                part(g, unitSphere, berry, Math.cos(a) * rr, yy + 0.004, Math.sin(a) * rr, 0.01, 0.008, 0.01);
            }
        } else {
            // crumble spilling over the edge
            for(let i = 0; i < 10; i++){
                const a = i * 0.63;
                part(g, unitSphere, crumbs[i % 2], Math.cos(a) * 0.078, 0.072, Math.sin(a) * 0.078, 0.012, 0.01, 0.012);
            }
        }
        return g;
    };
    // ---------- cinnamon roll ----------
    const spiralPts = (phase)=>{
        const pts = [];
        const turns = 2.4;
        for(let i = 0; i <= 70; i++){
            const u = i / 70;
            const a = u * turns * Math.PI * 2 + phase;
            const r = 0.012 + u * 0.056;
            pts.push(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](Math.cos(a) * r, 0.064, Math.sin(a) * r));
        }
        return pts;
    };
    const rollAt = (x, y, z, s = 1)=>{
        const g = mkGroup(x, y, z, 0, s);
        part(g, new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CylinderGeometry"](0.075, 0.078, 0.06, 28), rollDough, 0, 0.03, 0);
        part(g, new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TubeGeometry"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CatmullRomCurve3"](spiralPts(0)), 140, 0.012, 8), rollSwirl, 0, 0, 0);
        part(g, new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TubeGeometry"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CatmullRomCurve3"](spiralPts(Math.PI)), 140, 0.011, 8), rollSwirl2, 0, 0, 0);
        // icing drips running down the sides
        for(let i = 0; i < 8; i++){
            const a = i / 8 * Math.PI * 2 + 0.2;
            const len = 0.022 + i % 3 * 0.01;
            part(g, unitSphere, glazeWhite, Math.cos(a) * 0.077, 0.058 - len * 0.5, Math.sin(a) * 0.077, 0.012, len, 0.012);
        }
        // drizzle on top
        let dx = -0.05;
        for(let i = 0; i < 11; i++){
            const dz = Math.sin(i * 1.7) * 0.03;
            part(g, unitSphere, glazeWhite, dx, 0.077, dz, 0.016, 0.007, 0.01, i * 0.6);
            dx += 0.01;
        }
        return g;
    };
    // ---------- cheese danish ----------
    const danishAt = (x, y, z, ry = 0, s = 1)=>{
        const g = mkGroup(x, y, z, ry, s);
        part(g, unitSphere, danishGold, 0, 0.035, 0, 0.135, 0.04, 0.075);
        // criss-cross braid
        for(let i = 0; i < 8; i++){
            const u = -1 + 2 * i / 7;
            part(g, unitSphere, i % 2 ? croA : croB, u * 0.085, 0.062, 0, 0.026, 0.02, 0.07, i % 2 ? 0.6 : -0.6);
        }
        part(g, unitSphere, cheeseMat, 0, 0.078, 0, 0.075, 0.014, 0.022);
        return g;
    };
    // ---------- tray contents + price tags ----------
    const tagAt = (cx, y, name, price)=>{
        box(0.17, 0.068, 0.01, tagBlack, cx, y + 0.038, pz + 0.19);
        const t = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](0.16, 0.06), canvasMaterial(makeTagCanvas(name, price), false));
        t.position.set(cx, y + 0.038, pz + 0.196);
        barRoot.add(t);
    };
    const [cL, cR] = trayCx;
    // top shelf: croissants | blueberry muffins
    {
        const y = ty[2] + 0.004;
        croissantAt(cL - 0.15, y, pz - 0.05, 0.15, 1.5);
        croissantAt(cL + 0.15, y, pz - 0.04, -0.1, 1.55);
        muffinAt(cR - 0.2, y, pz - 0.04, 'blueberry', 1.25);
        muffinAt(cR + 0.2, y, pz - 0.04, 'blueberry', 1.25);
        tagAt(cL, ty[2], 'Croissant', '$2.50');
        tagAt(cR, ty[2], 'Blueberry Muffin', '$3.00');
    }
    // middle shelf: pain au chocolat | cinnamon rolls
    {
        const y = ty[1] + 0.004;
        painAt(cL - 0.16, y, pz - 0.05, 0.2, 1.25);
        painAt(cL + 0.16, y, pz - 0.04, -0.15, 1.25);
        rollAt(cR - 0.2, y, pz - 0.04, 1.2);
        rollAt(cR + 0.2, y, pz - 0.04, 1.2);
        tagAt(cL, ty[1], 'Pain au Chocolat', '$2.75');
        tagAt(cR, ty[1], 'Cinnamon Roll', '$3.50');
    }
    // bottom shelf: cheese danish | vanilla muffins
    {
        const y = ty[0] + 0.004;
        danishAt(cL - 0.18, y, pz - 0.05, 0.25, 1.15);
        danishAt(cL + 0.18, y, pz - 0.04, -0.2, 1.15);
        muffinAt(cR - 0.2, y, pz - 0.04, 'vanilla', 1.25);
        muffinAt(cR + 0.2, y, pz - 0.04, 'vanilla', 1.25);
        tagAt(cL, ty[0], 'Cheese Danish', '$3.00');
        tagAt(cR, ty[0], 'Vanilla Muffin', '$2.75');
    }
    // ---------- jars + plant on top of the case ----------
    const jar = (x, label, fill, topFill)=>{
        cyl(0.07, 0.07, 0.17, M.glass, x, roofTop + 0.085, pz, null, 18);
        cyl(0.064, 0.064, 0.1, fill, x, roofTop + 0.055, pz, null, 16);
        if (topFill) cyl(0.064, 0.064, 0.05, topFill, x, roofTop + 0.13, pz, null, 16);
        cyl(0.074, 0.074, 0.028, M.black, x, roofTop + 0.184, pz, null, 18); // lid
        if (label) {
            const l = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](0.075, 0.028), canvasMaterial(makeTagCanvas(label), false));
            l.position.set(x, roofTop + 0.08, pz + 0.0715);
            barRoot.add(l);
        }
    };
    const flour = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xf2eee6, {
        roughness: 0.9
    });
    const brownSugar = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x7a5230, {
        roughness: 0.95
    });
    const whiteSugar = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xf0e8d8, {
        roughness: 0.9
    });
    const chips = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x24120a, {
        roughness: 0.6
    });
    // flour jar (wide, wooden lid, no label)
    cyl(0.085, 0.085, 0.13, M.glass, px - 0.78, roofTop + 0.065, pz, null, 18);
    cyl(0.079, 0.079, 0.1, flour, px - 0.78, roofTop + 0.055, pz, null, 16);
    cyl(0.088, 0.088, 0.022, walnutPlain, px - 0.78, roofTop + 0.141, pz, null, 18);
    cyl(0.089, 0.089, 0.006, brass, px - 0.78, roofTop + 0.128, pz, null, 18);
    jar(px - 0.5, 'COFFEE BEANS', bean);
    jar(px - 0.22, 'BROWN SUGAR', brownSugar, whiteSugar);
    jar(px + 0.06, 'CHOCOLATE CHIPS', chips, whiteSugar);
    // leafy plant in a white pot
    {
        const potX = px + 0.62;
        const baseY = roofTop + 0.11;
        cyl(0.075, 0.06, 0.11, pot, potX, roofTop + 0.055, pz, null, 20);
        const up = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](0, 1, 0);
        for(let i = 0; i < 16; i++){
            const a = i * 2.4;
            const lean = 0.2 + i % 4 * 0.22;
            const len = 0.13 + i % 5 * 0.025;
            const dir = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](Math.sin(lean) * Math.cos(a), Math.cos(lean), Math.sin(lean) * Math.sin(a));
            const m = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](unitSphere, i % 2 ? leaf : leafLight);
            m.scale.set(0.04, len / 2, 0.008);
            m.quaternion.setFromUnitVectors(up, dir);
            m.position.set(potX + dir.x * len * 0.5, baseY + dir.y * len * 0.5, pz + dir.z * len * 0.5);
            m.castShadow = true;
            barRoot.add(m);
        }
    }
    // warm light inside the case
    pointLight(0xffc27a, 0.5, 2.2, px, TOP + 0.5, pz + 0.05);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/three/environments/bar.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildBar",
    ()=>buildBar
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/builders.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/materials.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$bakeryCase$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/environments/bakeryCase.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$coffeeShelves$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/environments/coffeeShelves.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$espressomachine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/environments/espressomachine.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$waitress$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/environments/waitress.ts [app-client] (ecmascript)");
;
;
;
;
;
;
;
// ---------- canvas helpers ----------
/** Plain DOM canvas, independent of the project's makeCanvas helper. */ function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
}
const SERIF = '"Playfair Display", "Cormorant Garamond", Georgia, "Times New Roman", serif';
const SANS = '"Helvetica Neue", Arial, sans-serif';
/** Draw text centred on cx with manual letter spacing (works in every browser). */ function spaced(ctx, text, cx, y, spacing) {
    const chars = [
        ...text
    ];
    const widths = chars.map((c)=>ctx.measureText(c).width);
    const total = widths.reduce((a, b)=>a + b, 0) + spacing * (chars.length - 1);
    let x = cx - total / 2;
    ctx.textAlign = 'left';
    chars.forEach((c, i)=>{
        ctx.fillText(c, x, y);
        x += widths[i] + spacing;
    });
}
function canvasMaterial(canvas, transparent = true) {
    const tex = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](canvas);
    tex.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
    tex.anisotropy = 8;
    return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        map: tex,
        transparent
    });
}
function goldGradient(ctx, y0, y1) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#f8e6b0');
    g.addColorStop(0.5, '#d9b26a');
    g.addColorStop(1, '#a87c36');
    return g;
}
// ---------- textures ----------
/** Nero-marquina style marble: near-black stone with fine gold and white veining. */ function makeMarbleTexture() {
    const W = 2048;
    const H = 320;
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d');
    if (!ctx) return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](c);
    const base = ctx.createLinearGradient(0, 0, W, 0);
    base.addColorStop(0, '#1a1816');
    base.addColorStop(0.5, '#262220');
    base.addColorStop(1, '#1b1917');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);
    // soft clouds
    for(let i = 0; i < 70; i++){
        const x = Math.random() * W;
        const y = Math.random() * H;
        const r = 40 + Math.random() * 150;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(90,80,70,0.10)');
        g.addColorStop(1, 'rgba(90,80,70,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const vein = (x, y, angle, steps, width, rgb, alpha)=>{
        const pts = [
            [
                x,
                y
            ]
        ];
        let a = angle;
        let px = x;
        let py = y;
        for(let i = 0; i < steps; i++){
            a += (Math.random() - 0.5) * 0.9;
            px += Math.cos(a) * (10 + Math.random() * 14);
            py += Math.sin(a) * (10 + Math.random() * 14);
            pts.push([
                px,
                py
            ]);
        }
        const stroke = (w, al)=>{
            ctx.strokeStyle = `rgba(${rgb},${al})`;
            ctx.lineWidth = w;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(pts[0][0], pts[0][1]);
            for(let i = 1; i < pts.length; i++)ctx.lineTo(pts[i][0], pts[i][1]);
            ctx.stroke();
        };
        stroke(width * 5, alpha * 0.12); // soft halo
        stroke(width, alpha);
    };
    for(let i = 0; i < 9; i++){
        const x = Math.random() * W;
        vein(x, -10, Math.PI / 2 + (Math.random() - 0.5) * 1.4, 30, 1.2 + Math.random() * 1.6, '240,232,216', 0.5);
    }
    for(let i = 0; i < 12; i++){
        const x = Math.random() * W;
        const y = Math.random() * H;
        vein(x, y, Math.random() * Math.PI * 2, 22, 0.8 + Math.random() * 1.2, '201,161,90', 0.55);
    }
    for(let i = 0; i < 20; i++){
        const x = Math.random() * W;
        const y = Math.random() * H;
        vein(x, y, Math.random() * Math.PI * 2, 10, 0.6, '240,232,216', 0.22);
    }
    const t = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](c);
    t.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
    t.anisotropy = 8;
    return t;
}
/** Deep warm micro-cement for the back wall. */ function makePlasterTexture() {
    const c = makeCanvas(512, 256);
    const ctx = c.getContext('2d');
    if (!ctx) return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](c);
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#241e1a');
    g.addColorStop(1, '#322a24');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);
    for(let i = 0; i < 5000; i++){
        const v = Math.random() * 40 - 20 | 0;
        ctx.fillStyle = `rgba(${90 + v},${78 + v},${66 + v},0.10)`;
        ctx.fillRect(Math.random() * 512, Math.random() * 256, 2 + Math.random() * 6, 1 + Math.random() * 3);
    }
    const t = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](c);
    t.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
    t.anisotropy = 4;
    return t;
}
// ---------- signage canvases ----------
function makeLogoCanvas() {
    const c = makeCanvas(1024, 512);
    const ctx = c.getContext('2d');
    if (!ctx) return c;
    ctx.clearRect(0, 0, 1024, 512);
    ctx.shadowColor = 'rgba(255,190,100,0.65)';
    ctx.shadowBlur = 22;
    const gold = goldGradient(ctx, 0, 512);
    ctx.strokeStyle = gold;
    ctx.fillStyle = gold;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // cup
    ctx.beginPath();
    ctx.moveTo(452, 150);
    ctx.lineTo(572, 150);
    ctx.quadraticCurveTo(572, 215, 512, 215);
    ctx.quadraticCurveTo(452, 215, 452, 150);
    ctx.stroke();
    // handle
    ctx.beginPath();
    ctx.moveTo(572, 160);
    ctx.quadraticCurveTo(606, 160, 598, 190);
    ctx.quadraticCurveTo(592, 206, 566, 204);
    ctx.stroke();
    // saucer
    ctx.beginPath();
    ctx.moveTo(430, 228);
    ctx.lineTo(594, 228);
    ctx.stroke();
    // steam
    ctx.beginPath();
    ctx.moveTo(512, 135);
    ctx.bezierCurveTo(470, 105, 545, 85, 506, 55);
    ctx.bezierCurveTo(490, 40, 500, 25, 520, 18);
    ctx.stroke();
    // wordmark (serif, gold)
    ctx.font = `500 132px ${SERIF}`;
    ctx.textBaseline = 'alphabetic';
    spaced(ctx, 'APERMUM', 512, 380, 16);
    // sub line with diamond ornaments
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(130, 448);
    ctx.lineTo(300, 448);
    ctx.moveTo(724, 448);
    ctx.lineTo(894, 448);
    ctx.stroke();
    for (const dx of [
        312,
        712
    ]){
        ctx.beginPath();
        ctx.moveTo(dx, 442);
        ctx.lineTo(dx + 6, 448);
        ctx.lineTo(dx, 454);
        ctx.lineTo(dx - 6, 448);
        ctx.closePath();
        ctx.fill();
    }
    ctx.font = `500 38px ${SANS}`;
    spaced(ctx, 'COFFEE BAR', 512, 462, 16);
    return c;
}
function makeHaloCanvas() {
    const c = makeCanvas(512, 256);
    const ctx = c.getContext('2d');
    if (!ctx) return c;
    const g = ctx.createRadialGradient(256, 128, 10, 256, 128, 250);
    g.addColorStop(0, 'rgba(255,170,80,0.40)');
    g.addColorStop(0.5, 'rgba(255,150,60,0.14)');
    g.addColorStop(1, 'rgba(255,140,50,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);
    return c;
}
function makeMenuCanvas() {
    const W = 768;
    const H = 1140;
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d');
    if (!ctx) return c;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1a1511');
    bg.addColorStop(1, '#100d0a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    // double gold border
    const gold = goldGradient(ctx, 0, H);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;
    ctx.strokeRect(22, 22, W - 44, H - 44);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(34, 34, W - 68, H - 68);
    // title
    ctx.fillStyle = gold;
    ctx.font = `500 58px ${SERIF}`;
    spaced(ctx, 'MENU', W / 2, 118, 18);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = gold;
    ctx.beginPath();
    ctx.moveTo(160, 150);
    ctx.lineTo(W / 2 - 14, 150);
    ctx.moveTo(W / 2 + 14, 150);
    ctx.lineTo(W - 160, 150);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2, 142);
    ctx.lineTo(W / 2 + 8, 150);
    ctx.lineTo(W / 2, 158);
    ctx.lineTo(W / 2 - 8, 150);
    ctx.closePath();
    ctx.fill();
    const section = (title, rows, y0)=>{
        ctx.fillStyle = gold;
        ctx.font = `600 32px ${SERIF}`;
        spaced(ctx, title, W / 2, y0, 10);
        ctx.font = `400 29px ${SERIF}`;
        rows.forEach(([name, price], i)=>{
            const y = y0 + 62 + i * 56;
            ctx.fillStyle = '#f0e2c4';
            ctx.textAlign = 'left';
            ctx.fillText(name, 80, y);
            const nameW = ctx.measureText(name).width;
            ctx.textAlign = 'right';
            ctx.fillStyle = '#d9b26a';
            ctx.fillText(price, W - 80, y);
            const priceW = ctx.measureText(price).width;
            // dotted leader
            ctx.fillStyle = 'rgba(217,178,106,0.45)';
            for(let x = 80 + nameW + 14; x < W - 80 - priceW - 14; x += 9){
                ctx.fillRect(x, y - 5, 2, 2);
            }
        });
    };
    section('COFFEE', [
        [
            'Espresso',
            '2.00'
        ],
        [
            'Americano',
            '2.50'
        ],
        [
            'Cappuccino',
            '3.00'
        ],
        [
            'Latte',
            '3.00'
        ],
        [
            'Mocha',
            '3.50'
        ],
        [
            'Caramel Latte',
            '3.50'
        ],
        [
            'Cold Brew',
            '3.00'
        ]
    ], 225);
    section('NON COFFEE', [
        [
            'Matcha Latte',
            '3.50'
        ],
        [
            'Chai Latte',
            '3.00'
        ],
        [
            'Hot Chocolate',
            '2.50'
        ],
        [
            'Iced Tea',
            '2.00'
        ]
    ], 700);
    ctx.fillStyle = '#f0e2c4';
    ctx.textAlign = 'center';
    ctx.font = `italic 400 30px ${SERIF}`;
    ctx.fillText('Good Things', W / 2, 1040);
    ctx.fillText('Take Time', W / 2, 1080);
    return c;
}
function makeChalkCanvas() {
    const W = 512;
    const H = 640;
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d');
    if (!ctx) return c;
    ctx.fillStyle = '#13100d';
    ctx.fillRect(0, 0, W, H);
    const gold = goldGradient(ctx, 0, H);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, W - 48, H - 48);
    ctx.lineWidth = 1;
    ctx.strokeRect(34, 34, W - 68, H - 68);
    ctx.textAlign = 'center';
    ctx.font = `500 74px ${SERIF}`;
    ctx.fillStyle = '#efe6d2';
    ctx.fillText('Good', W / 2, 190);
    ctx.fillText('Coffee', W / 2, 280);
    // ornament
    ctx.fillStyle = gold;
    ctx.fillRect(W / 2 - 60, 318, 120, 2);
    ctx.font = `italic 500 74px ${SERIF}`;
    ctx.fillText('Better', W / 2, 430);
    ctx.fillText('Days', W / 2, 520);
    return c;
}
function buildBar(root, M) {
    const BAR_SHIFT = -1.5;
    const barRoot = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
    barRoot.position.x = BAR_SHIFT;
    root.add(barRoot);
    const { box, cyl } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeBuilders"])(barRoot);
    // ---------- local materials ----------
    const marble = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshStandardMaterial"]({
        map: makeMarbleTexture(),
        roughness: 0.16,
        metalness: 0.08
    });
    const plaster = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshStandardMaterial"]({
        map: makePlasterTexture(),
        roughness: 0.95,
        metalness: 0
    });
    const walnutBack = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x2a1a10, {
        roughness: 0.8
    });
    const walnutPlain = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x5a3720, {
        roughness: 0.5,
        metalness: 0.05
    });
    // reeded front: white base colour, tinted per instance
    const fluteMat = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xffffff, {
        roughness: 0.48,
        metalness: 0.05
    });
    // brass: no env map in the scene, so a little emissive keeps it glowing warm
    const brass = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xc9a15a, {
        roughness: 0.28,
        metalness: 0.65,
        emissive: 0x3d2c0f,
        emissiveIntensity: 0.7
    });
    const graphite = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x1c1d20, {
        roughness: 0.32,
        metalness: 0.6
    });
    const cognac = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x6e3a1c, {
        roughness: 0.42,
        metalness: 0.05
    });
    const bean = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x2a170c, {
        roughness: 0.7
    });
    const leaf = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x2f5a2f, {
        roughness: 0.8
    });
    const leafLight = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x4a7a3a, {
        roughness: 0.8
    });
    const pot = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xe8e2d6, {
        roughness: 0.7
    });
    const led = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        color: 0xffb457
    });
    const pointLight = (color, intensity, distance, x, y, z)=>{
        const light = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PointLight"](color, intensity * Math.PI, distance, 1);
        light.position.set(x, y, z);
        barRoot.add(light);
    };
    /** Cylinder with free rotation (the shared `cyl` helper is upright only). */ const cylR = (rt, rb, h, material, x, y, z, rx = 0, ry = 0, rz = 0, seg = 20)=>{
        const m = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CylinderGeometry"](rt, rb, h, seg), material);
        m.position.set(x, y, z);
        m.rotation.set(rx, ry, rz);
        m.castShadow = m.receiveShadow = true;
        barRoot.add(m);
        return m;
    };
    const blob = (material, sx, sy, sz, x, y, z, rz = 0)=>{
        const m = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SphereGeometry"](1, 12, 8), material);
        m.scale.set(sx, sy, sz);
        m.position.set(x, y, z);
        m.rotation.z = rz;
        m.castShadow = true;
        barRoot.add(m);
        return m;
    };
    const TOP = 1.26; // counter surface height
    // ---------- counter ----------
    box(8, 1.1, 0.9, walnutBack, -4, 0.55, -5.55);
    // reeded walnut front (instanced: one draw call, per-reed colour variation)
    {
        const N = 78;
        const reeds = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["InstancedMesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CylinderGeometry"](0.043, 0.043, 1.0, 10), fluteMat, N);
        const dummy = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Object3D"]();
        const col = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Color"]();
        const tones = [
            0x6a4025,
            0x5b3520,
            0x744a2b,
            0x4e2e1b
        ];
        for(let i = 0; i < N; i++){
            dummy.position.set(-7.8 + i * 0.1, 0.55, -5.07);
            dummy.updateMatrix();
            reeds.setMatrixAt(i, dummy.matrix);
            col.setHex(tones[(i * 7 + (i >> 2)) % tones.length]);
            reeds.setColorAt(i, col);
        }
        reeds.instanceMatrix.needsUpdate = true;
        if (reeds.instanceColor) reeds.instanceColor.needsUpdate = true;
        reeds.castShadow = true;
        reeds.receiveShadow = true;
        barRoot.add(reeds);
    }
    // brass dividers between reeded sections + end caps
    for(let k = 0; k < 6; k++){
        box(0.03, 1.08, 0.08, brass, -8 + k * 1.6, 0.55, -5.05);
    }
    // brass inlay under the top and a dark recessed plinth
    box(8.0, 0.025, 0.07, brass, -4, 1.07, -5.04);
    box(8.0, 0.1, 0.05, graphite, -4, 0.05, -5.04);
    box(8.0, 0.015, 0.06, brass, -4, 0.105, -5.04);
    // marble top with a brass lip
    box(8.3, 0.16, 1.3, marble, -4, 1.18, -5.6);
    box(8.3, 0.02, 0.02, brass, -4, 1.1, -4.95);
    // glowing LED strips
    box(7.9, 0.03, 0.03, led, -4, 1.04, -5.02);
    box(7.9, 0.03, 0.03, led, -4, 0.02, -5.02);
    pointLight(0xffa640, 0.6, 3, -6, 0.9, -4.8);
    pointLight(0xffa640, 0.6, 3, -2, 0.9, -4.8);
    // brass foot rail + brackets
    cylR(0.022, 0.022, 8.0, brass, -4, 0.28, -4.8, 0, 0, Math.PI / 2, 16);
    for(let k = 0; k < 6; k++){
        box(0.03, 0.03, 0.2, brass, -8 + k * 1.6, 0.28, -4.92);
    }
    // ---------- back wall ----------
    box(8.2, 2.7, 0.06, plaster, -4, 2.3, -6.93);
    // brass trim: crown line, base line and a vertical divider
    box(8.2, 0.03, 0.07, brass, -4, 3.65, -6.9);
    box(8.2, 0.02, 0.05, brass, -4, 0.96, -6.9);
    box(0.025, 1.95, 0.02, brass, -3.2, 2.675, -6.885);
    // marble backsplash behind the machines
    box(6.5, 0.7, 0.03, marble, -3.3, 1.35, -6.885);
    box(6.5, 0.02, 0.04, brass, -3.3, 1.71, -6.88);
    // warm wall-wash strip along the top
    box(7.9, 0.015, 0.02, led, -4, 3.58, -6.87);
    // glowing halo behind the logo
    const halo = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](3.8, 1.7), new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        map: (()=>{
            const t = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](makeHaloCanvas());
            t.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
            return t;
        })(),
        transparent: true,
        depthWrite: false,
        blending: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AdditiveBlending"]
    }));
    halo.position.set(-1.6, 2.85, -6.89);
    barRoot.add(halo);
    // logo
    const logo = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](2.8, 1.4), canvasMaterial(makeLogoCanvas()));
    logo.position.set(-1.6, 2.85, -6.88);
    barRoot.add(logo);
    // ---------- menu board (centre of the back wall) ----------
    const MENU_X = -4.0; // change this to slide the menu left / right
    const MENU_Y = 2.65;
    const menuGroup = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
    menuGroup.position.set(MENU_X, MENU_Y, -6.9);
    menuGroup.scale.setScalar(0.85);
    barRoot.add(menuGroup);
    const menuFrame = box(1.38, 1.98, 0.04, walnutPlain, 0, 0, 0);
    const menuBrass = box(1.31, 1.91, 0.02, brass, 0, 0, 0.015); // brass inner frame
    const menu = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](1.24, 1.84), canvasMaterial(makeMenuCanvas(), false));
    menu.position.set(0, 0, 0.03);
    // brass picture light
    const menuLight = box(0.9, 0.03, 0.08, brass, 0, 1.08, 0.06);
    const menuLed = box(0.8, 0.01, 0.02, led, 0, 1.065, 0.08);
    menuGroup.add(menuFrame, menuBrass, menu, menuLight, menuLed);
    // ---------- built-in coffee shelf unit, left of the menu (see coffeeShelves.ts) ----------
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$coffeeShelves$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildCoffeeShelves"])(barRoot, {
        M,
        bean,
        pot,
        leaf,
        leafLight,
        led
    });
    // ---------- premium three-group espresso machine (see espressoMachine.ts) ----------
    // centred at x = -5.1, z = -5.85, ~1.8 wide
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$espressomachine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildEspressoMachine"])(barRoot, {
        M,
        TOP,
        brass,
        graphite,
        pointLight,
        x: -5.1,
        z: -5.85
    });
    // ---------- grinders ----------
    const mz = -5.85;
    [
        -3.95,
        -3.5
    ].forEach((x)=>{
        box(0.26, 0.45, 0.3, graphite, x, TOP + 0.225, mz);
        cyl(0.135, 0.135, 0.012, brass, x, TOP + 0.45, mz, null, 18); // brass collar
        cyl(0.12, 0.09, 0.3, M.glass, x, TOP + 0.6, mz, null, 16);
        cyl(0.105, 0.08, 0.22, bean, x, TOP + 0.56, mz, null, 16);
        cyl(0.125, 0.125, 0.03, brass, x, TOP + 0.77, mz, null, 18); // brass lid
        blob(brass, 0.025, 0.025, 0.025, x, TOP + 0.8, mz);
        box(0.1, 0.1, 0.1, M.metal, x, TOP + 0.1, -5.68); // dosing spot
        box(0.12, 0.02, 0.01, brass, x, TOP + 0.3, -5.695); // badge
    });
    // ---------- left hoppers / tools ----------
    [
        -6.9,
        -6.55
    ].forEach((x)=>{
        box(0.28, 0.42, 0.3, graphite, x, TOP + 0.21, -6.1);
        cyl(0.09, 0.09, 0.2, M.glass, x, TOP + 0.52, -6.1, null, 14);
        cyl(0.08, 0.08, 0.14, bean, x, TOP + 0.49, -6.1, null, 14);
        cyl(0.095, 0.095, 0.025, brass, x, TOP + 0.635, -6.1, null, 14);
    });
    // tool pot (moved left to clear the wider espresso machine)
    const POT_X = -6.28;
    cyl(0.06, 0.055, 0.16, brass, POT_X, TOP + 0.08, -5.8, null, 14);
    for(let i = 0; i < 4; i++){
        cylR(0.008, 0.008, 0.2, M.chrome, POT_X - 0.015 + i * 0.02, TOP + 0.2, -5.8, 0, 0, (i - 1.5) * 0.12, 6);
    }
    // milk pitchers
    for (const px2 of [
        -7.5,
        -7.3
    ]){
        cyl(0.045, 0.035, 0.11, M.chrome, px2, TOP + 0.055, -5.8, null, 14);
    }
    // bud vase with a stem
    cyl(0.035, 0.05, 0.14, M.ceramic, -7.75, TOP + 0.07, -5.3, null, 14);
    cylR(0.004, 0.004, 0.24, leaf, -7.75, TOP + 0.24, -5.3, 0, 0, 0.12, 5);
    blob(leafLight, 0.04, 0.025, 0.025, -7.72, TOP + 0.36, -5.3, 0.4);
    blob(leaf, 0.035, 0.022, 0.022, -7.78, TOP + 0.3, -5.3, -0.5);
    // pour-over station
    {
        const sx = -2.95;
        const sz = -5.8;
        const ringY = TOP + 0.24;
        cyl(0.1, 0.11, 0.02, brass, sx, TOP + 0.01, sz, null, 20); // base
        cyl(0.01, 0.01, 0.24, brass, sx - 0.07, TOP + 0.14, sz, null, 8); // post
        box(0.1, 0.014, 0.02, brass, sx - 0.02, ringY, sz); // arm
        const ring = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TorusGeometry"](0.055, 0.007, 8, 20), brass);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(sx + 0.03, ringY, sz);
        barRoot.add(ring);
        cyl(0.065, 0.02, 0.09, M.ceramic, sx + 0.03, ringY + 0.04, sz, null, 18); // dripper
        cyl(0.05, 0.07, 0.16, M.glass, sx + 0.03, TOP + 0.1, sz, null, 18); // server
        cyl(0.045, 0.06, 0.07, bean, sx + 0.03, TOP + 0.065, sz, null, 16); // brewed coffee
    }
    // ---------- bakery display case (see bakeryCase.ts) ----------
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$bakeryCase$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildBakeryCase"])(barRoot, {
        M,
        TOP,
        brass,
        bean,
        pot,
        leaf,
        leafLight,
        walnutPlain,
        pointLight
    });
    // brass-framed sign
    box(0.54, 0.66, 0.03, brass, -0.35, TOP + 0.31, -5.955);
    box(0.5, 0.62, 0.04, graphite, -0.35, TOP + 0.31, -5.95);
    const chalk = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](0.44, 0.55), canvasMaterial(makeChalkCanvas(), false));
    chalk.position.set(-0.35, TOP + 0.31, -5.925);
    barRoot.add(chalk);
    // ---------- welcoming waitress in chef clothes (see waitress.ts) ----------
    // she always faces the camera, smiles and waves with a "Welcome!" bubble.
    // move x / z to put her next to your door; set voice: true to also say it aloud.
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$environments$2f$waitress$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildWaitress"])(barRoot, {
        x: 0.9,
        z: -5.3,
        hat: true,
        voice: false
    });
    // ---------- bar stools ----------
    const ringGeo = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TorusGeometry"](0.17, 0.012, 6, 24);
    for(let i = 0; i < 5; i++){
        const x = -7.2 + i * 1.6;
        cyl(0.23, 0.22, 0.08, cognac, x, 0.8, -4.5, null, 28); // leather cushion
        cyl(0.235, 0.235, 0.03, walnutPlain, x, 0.745, -4.5, null, 28); // wood base
        cyl(0.236, 0.236, 0.008, brass, x, 0.728, -4.5, null, 28); // brass trim
        for (const [dx, dz] of [
            [
                -0.14,
                -0.1
            ],
            [
                0.14,
                -0.1
            ],
            [
                -0.14,
                0.1
            ],
            [
                0.14,
                0.1
            ]
        ]){
            cyl(0.013, 0.01, 0.72, brass, x + dx, 0.37, -4.5 + dz, null, 8);
        }
        const ring = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](ringGeo, brass);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(x, 0.3, -4.5);
        ring.castShadow = true;
        barRoot.add(ring);
    }
    // ---------- brass pendant lights ----------
    const shadeGeo = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SphereGeometry"](0.2, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const shadeMat = brass.clone();
    shadeMat.side = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DoubleSide"];
    [
        -6.2,
        -4,
        -1.8
    ].forEach((x)=>{
        cyl(0.006, 0.006, 1.0, M.black, x, 3.66, -5.4, null, 4); // cord
        cyl(0.03, 0.03, 0.04, brass, x, 3.16, -5.4, null, 10); // ceiling cap
        const shade = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](shadeGeo, shadeMat);
        shade.scale.y = 0.85;
        shade.position.set(x, 2.95, -5.4);
        shade.castShadow = true;
        barRoot.add(shade);
        cyl(0.205, 0.205, 0.012, brass, x, 2.95, -5.4, null, 28); // rim
        blob(led, 0.06, 0.06, 0.06, x, 2.88, -5.4); // glowing bulb
        pointLight(0xffb066, 0.7, 6, x, 2.7, -5.4);
    });
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/three/environments/coffeeShelves.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildCoffeeShelves",
    ()=>buildCoffeeShelves
]);
/**
 * coffeeShelves.ts
 * ---------------------------------------------------------------------------
 * Built-in wooden shelf unit for the left side of the bar's back wall.
 *
 * LAYOUT (looking at the wall from the front)
 *
 *   x: -8.05 ───────────────────────────────► -4.75     (3.3 m wide)
 *   y:  3.50  ┌────┬────┬────┬────┬────┐  top row     (5 cells)
 *             │ 🪴 │jars│kettle│cups│cone│
 *       2.90  ├────┴──┬─┴────┴─┬──┴────┤
 *             │ bags  │ cups,  │bottles│  middle row  (3 cells)
 *       2.30  ├────┬──┴─┬────┬─┴──┬────┤
 *             │glass│bags│cups│pour│ 🪴 │  bottom row  (5 cells)
 *       1.70  └────┴────┴────┴────┴────┘
 *
 * The three rows are staggered (5 - 3 - 5 cells) like the reference photo.
 *
 * HOW THE FILE IS ORGANISED
 *   1. Canvas helpers  : wood grain, glow, bag labels, bottle labels
 *   2. buildCoffeeShelves():
 *        a. constants and materials
 *        b. small mesh helpers
 *        c. item builders (bag, jar, cup, kettle, plant ...)
 *        d. the wooden structure (boards, dividers, LED strips)
 *        e. filling every cell, row by row
 *
 * All positions are in the bar's local space (they are added to `barRoot`).
 * Every item builder takes (x, floor, z): x/z is the centre of the item and
 * `floor` is the y of the surface it stands on; the item is built upwards.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/builders.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/materials.ts [app-client] (ecmascript)");
;
;
;
// ============================================================================
// 1. CANVAS HELPERS
// ============================================================================
const SANS = '"Helvetica Neue", Arial, sans-serif';
/** Plain DOM canvas of the given size. */ function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
}
/** Unlit material that shows a canvas as a texture (used for labels). */ function canvasMaterial(canvas, transparent = false) {
    const tex = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](canvas);
    tex.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
    tex.anisotropy = 8;
    return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        map: tex,
        transparent
    });
}
/**
 * Warm oak grain texture.
 * @param vertical true  = grain runs up/down (back panel, dividers, end panels)
 *                 false = grain runs left/right (the horizontal boards)
 */ function makeWoodTexture(vertical) {
    const S = 512;
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d');
    if (!ctx) return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](c);
    // base colour: medium warm oak
    ctx.fillStyle = '#a06a38';
    ctx.fillRect(0, 0, S, S);
    // broad light/dark tone bands so the wood is not flat
    for(let i = 0; i < 14; i++){
        const p = Math.random() * S;
        const w = 20 + Math.random() * 60;
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(70,38,16,0.10)' : 'rgba(210,150,90,0.10)';
        if (vertical) ctx.fillRect(p, 0, w, S);
        else ctx.fillRect(0, p, S, w);
    }
    // fine grain lines with a little waviness
    for(let i = 0; i < 420; i++){
        const p = Math.random() * S;
        const a = 0.05 + Math.random() * 0.14;
        ctx.strokeStyle = Math.random() < 0.6 ? `rgba(60,30,12,${a})` : `rgba(230,170,110,${a})`;
        ctx.lineWidth = 0.6 + Math.random() * 1.8;
        const wob = (Math.random() - 0.5) * 10;
        ctx.beginPath();
        if (vertical) {
            ctx.moveTo(p, 0);
            ctx.quadraticCurveTo(p + wob, S / 2, p, S);
        } else {
            ctx.moveTo(0, p);
            ctx.quadraticCurveTo(S / 2, p + wob, S, p);
        }
        ctx.stroke();
    }
    // thin dark seams between planks (vertical wood only)
    if (vertical) {
        ctx.fillStyle = 'rgba(40,20,8,0.35)';
        for(let x = 128; x < S; x += 128)ctx.fillRect(x - 1, 0, 2, S);
    }
    const t = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](c);
    t.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
    t.anisotropy = 8;
    return t;
}
/** Soft warm gradient (bright at the top, fading down): the LED wash on the wood. */ function makeGlowCanvas() {
    const c = makeCanvas(64, 128);
    const ctx = c.getContext('2d');
    if (!ctx) return c;
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, 'rgba(255,175,80,0.55)');
    g.addColorStop(0.35, 'rgba(255,150,60,0.18)');
    g.addColorStop(1, 'rgba(255,140,50,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 128);
    return c;
}
/**
 * Label for a coffee bag: coloured panel, bold name, small sub line, bean icon.
 * @param title e.g. "ETHIOPIA SIDAMO" (split over two lines at the space)
 * @param sub   small text under the name
 * @param kraft true = cream label for a kraft bag, false = dark label for a black bag
 */ function makeBagLabelCanvas(title, sub, kraft) {
    const W = 256;
    const H = 320;
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d');
    if (!ctx) return c;
    const bg = kraft ? '#efe4cc' : '#1d1b18';
    const fg = kraft ? '#2b2118' : '#f1ece0';
    // panel + thin inner border
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = fg;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, W - 20, H - 20);
    ctx.globalAlpha = 1;
    // name: one line per word, shrunk until the widest line fits
    const lines = title.split(' ');
    let size = 52;
    ctx.font = `700 ${size}px ${SANS}`;
    while(Math.max(...lines.map((l)=>ctx.measureText(l).width)) > W - 50 && size > 16){
        size -= 2;
        ctx.font = `700 ${size}px ${SANS}`;
    }
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lineH = size * 1.1;
    const y0 = 120 - (lines.length - 1) * lineH / 2;
    lines.forEach((l, i)=>ctx.fillText(l, W / 2, y0 + i * lineH));
    // sub line
    ctx.font = `400 22px ${SANS}`;
    ctx.fillText(sub, W / 2, 205);
    // coffee-bean icon (ellipse + centre curve)
    ctx.save();
    ctx.translate(W / 2, 262);
    ctx.rotate(0.5);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.quadraticCurveTo(8, 0, 0, 20);
    ctx.stroke();
    ctx.restore();
    return c;
}
/** Label for a syrup bottle: black with a thin gold border and white text. */ function makeBottleLabelCanvas(text) {
    const W = 128;
    const H = 192;
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d');
    if (!ctx) return c;
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#d9b26a';
    ctx.lineWidth = 3;
    ctx.strokeRect(6, 6, W - 12, H - 12);
    // shrink the text until it fits inside the border
    let size = 30;
    ctx.font = `700 ${size}px ${SANS}`;
    while(ctx.measureText(text).width > W - 24 && size > 12){
        size -= 2;
        ctx.font = `700 ${size}px ${SANS}`;
    }
    ctx.fillStyle = '#f4efe6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, W / 2, H / 2);
    return c;
}
function buildCoffeeShelves(barRoot, deps) {
    const { M, bean, pot, leaf, leafLight, led } = deps;
    const { box, cyl } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeBuilders"])(barRoot);
    // --------------------------------------------------------------------------
    // a. CONSTANTS  (change these to resize / move the whole unit)
    // --------------------------------------------------------------------------
    const X_LEFT = -8.05; // left edge of the unit
    const X_RIGHT = -4.75; // right edge (the menu board starts just after)
    const W = X_RIGHT - X_LEFT; // total width
    const CX = (X_LEFT + X_RIGHT) / 2; // centre x
    const BOARD_Y = [
        1.7,
        2.3,
        2.9,
        3.5
    ]; // centre height of the 4 horizontal boards
    const BOARD_T = 0.04; // board thickness
    const SIDE_T = 0.04; // end-panel thickness
    const DIV_T = 0.03; // vertical divider thickness
    const DEPTH = 0.4; // how deep the unit is
    const Z_C = -6.7; // z centre of boards / dividers
    const Z_BACK = -6.9; // wall surface
    const Z_FRONT = Z_BACK + DEPTH; // front edge of the boards
    const Z_ITEM = -6.68; // default z for items standing on a shelf
    const PANEL_H = BOARD_Y[3] - BOARD_Y[0] + BOARD_T; // full height of the unit
    const PANEL_CY = (BOARD_Y[3] + BOARD_Y[0]) / 2; // centre height of the unit
    const ROW_H = BOARD_Y[1] - BOARD_Y[0] - BOARD_T; // clear height inside a row
    const INNER_L = X_LEFT + SIDE_T; // inside left edge
    const INNER_R = X_RIGHT - SIDE_T; // inside right edge
    const INNER_W = INNER_R - INNER_L;
    /** Y of the surface items stand on, per row: [bottom, middle, top]. */ const FLOOR = [
        0,
        1,
        2
    ].map((r)=>BOARD_Y[r] + BOARD_T / 2);
    /** Y of the underside of the board above each row. */ const CEIL = [
        0,
        1,
        2
    ].map((r)=>BOARD_Y[r + 1] - BOARD_T / 2);
    /**
   * Split the inside width into `n` equal cells.
   * Each cell has its left edge x0, centre cx and width w.
   */ const cellsFor = (n)=>{
        const w = INNER_W / n;
        return Array.from({
            length: n
        }, (_, i)=>({
                x0: INNER_L + i * w,
                cx: INNER_L + (i + 0.5) * w,
                w
            }));
    };
    /** Cells per row: bottom = 5, middle = 3, top = 5 (staggered like the photo). */ const ROW_CELLS = [
        cellsFor(5),
        cellsFor(3),
        cellsFor(5)
    ];
    // --------------------------------------------------------------------------
    // a. MATERIALS
    // --------------------------------------------------------------------------
    // wood: horizontal grain for boards, vertical grain for everything upright
    const woodBoard = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshStandardMaterial"]({
        map: makeWoodTexture(false),
        roughness: 0.55
    });
    const woodUpright = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshStandardMaterial"]({
        map: makeWoodTexture(true),
        roughness: 0.6
    });
    // warm gradient wash on the back panel under each LED strip
    const glowTex = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](makeGlowCanvas());
    glowTex.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
    const glowMat = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        map: glowTex,
        transparent: true,
        depthWrite: false,
        blending: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AdditiveBlending"]
    });
    const bagBlack = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x17140f, {
        roughness: 0.85
    });
    const bagKraft = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xb08a5a, {
        roughness: 0.9
    });
    const bagKraftDark = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x8f6c42, {
        roughness: 0.9
    }); // crimped top of kraft bags
    const bagBlackDark = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x0c0a08, {
        roughness: 0.9
    }); // crimped top of black bags
    const woodLid = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xc89a5a, {
        roughness: 0.6
    }); // light wood lids / collars
    const coffeeDark = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x2a170c, {
        roughness: 0.4
    }); // brewed coffee
    const canisterBlack = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x151515, {
        roughness: 0.35,
        metalness: 0.5
    });
    const canisterCream = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0xe9dcc2, {
        roughness: 0.5,
        metalness: 0.2
    });
    // amber glass for the syrup bottles (translucent)
    const amber = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshStandardMaterial"]({
        color: 0x7a4510,
        roughness: 0.15,
        transparent: true,
        opacity: 0.92
    });
    // --------------------------------------------------------------------------
    // b. SMALL MESH HELPERS
    // --------------------------------------------------------------------------
    const unitSphere = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SphereGeometry"](1, 12, 8); // shared by every ellipsoid
    /** Add any geometry to the bar at a position / rotation. */ const mesh = (geo, material, x, y, z, rx = 0, ry = 0, rz = 0)=>{
        const m = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](geo, material);
        m.position.set(x, y, z);
        m.rotation.set(rx, ry, rz);
        m.castShadow = true;
        barRoot.add(m);
        return m;
    };
    /** Squashed / stretched sphere (leaves, bowls, knobs). */ const ell = (material, sx, sy, sz, x, y, z, rz = 0)=>{
        const m = mesh(unitSphere, material, x, y, z, 0, 0, rz);
        m.scale.set(sx, sy, sz);
        return m;
    };
    /** Cylinder with free rotation (the shared `cyl` helper can only stand upright). */ const cylR = (rt, rb, h, material, x, y, z, rx = 0, ry = 0, rz = 0, seg = 12)=>mesh(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CylinderGeometry"](rt, rb, h, seg), material, x, y, z, rx, ry, rz);
    /**
   * Half-ring handle that bulges to the right (+x), used on cups, mugs,
   * kettle and press. (x, y) is the centre of the ring.
   */ const handle = (material, r, tube, x, y, z)=>mesh(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TorusGeometry"](r, tube, 8, 16, Math.PI), material, x, y, z, 0, 0, -Math.PI / 2);
    /** Flat plane showing a canvas (labels glued onto bags and bottles). */ const labelPlane = (canvas, w, h, x, y, z)=>{
        const m = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](w, h), canvasMaterial(canvas));
        m.position.set(x, y, z);
        barRoot.add(m);
        return m;
    };
    // --------------------------------------------------------------------------
    // c. ITEM BUILDERS
    // --------------------------------------------------------------------------
    /**
   * Coffee bag: box body, crimped top, optional printed label.
   * @param kraft  true = brown kraft paper, false = black bag
   * @param title  label name; null = plain bag (used for the bags behind)
   * @param sub    small label text
   * @param h      bag height
   */ const bag = (x, floor, z, kraft, title = null, sub = '', h = 0.34)=>{
        const w = 0.2; // bag width
        // main body
        box(w, h, 0.08, kraft ? bagKraft : bagBlack, x, floor + h / 2, z);
        // crimped top band
        box(w * 0.94, 0.03, 0.085, kraft ? bagKraftDark : bagBlackDark, x, floor + h - 0.015, z);
        // printed label on the front face (only for the front bags)
        if (title) {
            labelPlane(makeBagLabelCanvas(title, sub, kraft), 0.13, 0.163, x, floor + h * 0.44, z + 0.0405);
        }
    };
    /** Glass jar full of beans with a light wooden lid. `s` scales the whole jar. */ const jar = (x, floor, z, s = 1)=>{
        cyl(0.06 * s, 0.06 * s, 0.15 * s, M.glass, x, floor + 0.075 * s, z, null, 16); // glass
        cyl(0.054 * s, 0.054 * s, 0.12 * s, bean, x, floor + 0.062 * s, z, null, 14); // beans
        cyl(0.062 * s, 0.062 * s, 0.025 * s, woodLid, x, floor + 0.1625 * s, z, null, 16); // lid
    };
    /** Cup standing on a saucer (white ceramic) with a handle on the right. */ const cupSet = (x, floor, z, s = 1)=>{
        cyl(0.075 * s, 0.065 * s, 0.008 * s, M.ceramic, x, floor + 0.004 * s, z, null, 20); // saucer
        cyl(0.045 * s, 0.032 * s, 0.055 * s, M.ceramic, x, floor + 0.0355 * s, z, null, 16); // cup
        handle(M.ceramic, 0.02 * s, 0.006 * s, x + 0.043 * s, floor + 0.037 * s, z); // handle
    };
    /** `count` cup-and-saucer sets stacked on top of each other. */ const cupStack = (x, floor, z, count, s = 1)=>{
        for(let i = 0; i < count; i++)cupSet(x, floor + i * 0.034 * s, z, s);
    };
    /** Tall white mug with a handle. */ const mug = (x, floor, z)=>{
        cyl(0.048, 0.044, 0.1, M.ceramic, x, floor + 0.05, z, null, 18);
        handle(M.ceramic, 0.035, 0.008, x + 0.047, floor + 0.055, z);
    };
    /** Small glass cup on a white saucer. `s` scales it. */ const glassCup = (x, floor, z, s = 1)=>{
        cyl(0.06 * s, 0.052 * s, 0.008 * s, M.ceramic, x, floor + 0.004 * s, z, null, 18); // saucer
        cyl(0.035 * s, 0.028 * s, 0.055 * s, M.glass, x, floor + 0.0355 * s, z, null, 14); // cup
        handle(M.glass, 0.018 * s, 0.005 * s, x + 0.034 * s, floor + 0.036 * s, z);
    };
    /** Cup with a white ceramic pour-over cone sitting on top. */ const cupWithDripper = (x, floor, z)=>{
        cupSet(x, floor, z, 1);
        cyl(0.05, 0.02, 0.05, M.ceramic, x, floor + 0.08, z, null, 16); // cone
        cyl(0.055, 0.055, 0.008, M.ceramic, x, floor + 0.107, z, null, 16); // rim
    };
    /** Empty glass pour-over cone on its own. */ const glassCone = (x, floor, z)=>{
        cyl(0.065, 0.02, 0.075, M.glass, x, floor + 0.0375, z, null, 16);
        cyl(0.068, 0.068, 0.008, M.glass, x, floor + 0.078, z, null, 16); // rim
    };
    /** Glass server with a pour-over cone on top and a little coffee inside. */ const pourOver = (x, floor, z, coneMat)=>{
        cyl(0.05, 0.07, 0.12, M.glass, x, floor + 0.06, z, null, 18); // glass server
        cyl(0.045, 0.06, 0.05, coffeeDark, x, floor + 0.03, z, null, 16); // brewed coffee
        handle(M.black, 0.04, 0.007, x + 0.065, floor + 0.06, z); // handle
        cyl(0.07, 0.02, 0.075, coneMat, x, floor + 0.1575, z, null, 18); // cone
        cyl(0.073, 0.073, 0.008, coneMat, x, floor + 0.2, z, null, 18); // cone rim
    };
    /** Hourglass-shaped glass carafe with a wooden collar. */ const carafe = (x, floor, z)=>{
        cyl(0.03, 0.07, 0.11, M.glass, x, floor + 0.055, z, null, 18); // lower cone
        cyl(0.065, 0.03, 0.09, M.glass, x, floor + 0.155, z, null, 18); // upper cone
        cyl(0.025, 0.055, 0.05, coffeeDark, x, floor + 0.03, z, null, 16); // coffee
        cyl(0.034, 0.034, 0.04, woodLid, x, floor + 0.113, z, null, 14); // wooden collar
    };
    /** Steel gooseneck kettle: body, lid, knob, long spout (left) and black handle (right). */ const kettle = (x, floor, z)=>{
        cyl(0.065, 0.09, 0.13, M.chrome, x, floor + 0.065, z, null, 20); // body
        cyl(0.05, 0.065, 0.03, M.chrome, x, floor + 0.145, z, null, 20); // lid
        ell(M.black, 0.018, 0.018, 0.018, x, floor + 0.17, z); // lid knob
        cylR(0.008, 0.015, 0.2, M.chrome, x - 0.13, floor + 0.12, z, 0, 0, 0.64); // spout
        handle(M.black, 0.055, 0.01, x + 0.085, floor + 0.09, z); // handle
    };
    /** Glass French press: frame, coffee, plunger rod and knob, side handle. */ const press = (x, floor, z)=>{
        cyl(0.06, 0.06, 0.02, M.black, x, floor + 0.01, z, null, 16); // base
        cyl(0.055, 0.055, 0.16, M.glass, x, floor + 0.1, z, null, 16); // glass beaker
        cyl(0.05, 0.05, 0.075, coffeeDark, x, floor + 0.0575, z, null, 14); // coffee
        cyl(0.06, 0.06, 0.02, M.black, x, floor + 0.19, z, null, 16); // lid ring
        cyl(0.005, 0.005, 0.08, M.chrome, x, floor + 0.24, z, null, 8); // plunger rod
        ell(M.black, 0.015, 0.015, 0.015, x, floor + 0.285, z); // plunger knob
        handle(M.black, 0.045, 0.007, x + 0.07, floor + 0.1, z); // handle
    };
    /** Amber syrup bottle with a black pump and a printed label. */ const bottle = (x, floor, z, label)=>{
        cyl(0.032, 0.036, 0.18, amber, x, floor + 0.09, z, null, 16); // body
        cyl(0.012, 0.016, 0.04, amber, x, floor + 0.2, z, null, 12); // neck
        cyl(0.01, 0.01, 0.03, M.black, x, floor + 0.235, z, null, 10); // pump stem
        box(0.055, 0.022, 0.022, M.black, x + 0.012, floor + 0.258, z); // pump head
        labelPlane(makeBottleLabelCanvas(label), 0.055, 0.082, x, floor + 0.085, z + 0.0355);
    };
    /** Round storage canister with a steel lid. */ const canister = (x, floor, z, body, r = 0.045, h = 0.13)=>{
        cyl(r, r, h, body, x, floor + h / 2, z, null, 18);
        cyl(r * 1.05, r * 1.05, 0.015, M.chrome, x, floor + h + 0.0075, z, null, 18);
    };
    /** Stemmed tasting glass: foot, stem and bowl. */ const tastingGlass = (x, floor, z)=>{
        cyl(0.035, 0.035, 0.004, M.glass, x, floor + 0.002, z, null, 14); // foot
        cyl(0.004, 0.004, 0.1, M.glass, x, floor + 0.054, z, null, 6); // stem
        ell(M.glass, 0.045, 0.05, 0.045, x, floor + 0.14, z); // bowl
    };
    /**
   * Fan of leaves growing out of a point (used by the plants).
   * Each leaf is a thin ellipsoid pointing away from (cx, baseY, cz).
   */ const leafFan = (cx, baseY, cz, count, len0, lenStep, halfW, lean0, leanStep)=>{
        const up = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](0, 1, 0);
        for(let i = 0; i < count; i++){
            const a = i * 2.4; // golden angle so leaves spread evenly around
            const lean = lean0 + i % 4 * leanStep; // how far each leaf tilts outwards
            const len = len0 + i % 5 * lenStep; // leaf length
            // direction the leaf points
            const dir = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](Math.sin(lean) * Math.cos(a), Math.cos(lean), Math.sin(lean) * Math.sin(a));
            const m = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](unitSphere, i % 2 ? leaf : leafLight);
            m.scale.set(halfW, len / 2, 0.008); // thin flat leaf
            m.quaternion.setFromUnitVectors(up, dir); // rotate the long axis onto `dir`
            m.position.set(cx + dir.x * len * 0.5, baseY + dir.y * len * 0.5, cz + dir.z * len * 0.5);
            m.castShadow = true;
            barRoot.add(m);
        }
    };
    /**
   * White pot with a leafy plant.
   * @param s     overall scale
   * @param trail true = add vines that hang down over the front of the shelf
   */ const pottedPlant = (x, floor, z, s = 1, trail = false)=>{
        cyl(0.07 * s, 0.055 * s, 0.1 * s, pot, x, floor + 0.05 * s, z, null, 16); // pot
        cyl(0.064 * s, 0.064 * s, 0.006, bean, x, floor + 0.1 * s, z, null, 14); // soil
        // main bush of leaves
        leafFan(x, floor + 0.1 * s, z, 14, 0.14 * s, 0.025 * s, 0.045 * s, 0.15, 0.25);
        if (trail) {
            // vines: leaves that leave the pot, curve forward, then hang straight down
            const rimY = floor + 0.1 * s;
            for(let i = 0; i < 11; i++){
                const forward = Math.min(i, 4) * 0.045; // move toward the front edge first
                ell(i % 2 ? leaf : leafLight, 0.05, 0.07, 0.015, x + 0.05 + Math.sin(i * 1.3) * 0.03, rimY - i * 0.045, z + 0.06 + forward, 0.4);
            }
        }
    };
    // --------------------------------------------------------------------------
    // d. THE WOODEN STRUCTURE
    // --------------------------------------------------------------------------
    // back panel (vertical planks) just in front of the plaster wall
    box(W, PANEL_H, 0.02, woodUpright, CX, PANEL_CY, Z_BACK + 0.01);
    // the four horizontal boards (bottom, two shelves, top)
    for (const y of BOARD_Y){
        box(W, BOARD_T, DEPTH, woodBoard, CX, y, Z_C);
    }
    // left and right end panels
    box(SIDE_T, PANEL_H, DEPTH, woodUpright, X_LEFT + SIDE_T / 2, PANEL_CY, Z_C);
    box(SIDE_T, PANEL_H, DEPTH, woodUpright, X_RIGHT - SIDE_T / 2, PANEL_CY, Z_C);
    // per row: vertical dividers, LED strip and glow wash for every cell
    ROW_CELLS.forEach((cells, r)=>{
        const rowCy = (BOARD_Y[r] + BOARD_Y[r + 1]) / 2; // vertical centre of the row
        // dividers sit on the boundary between neighbouring cells
        cells.slice(1).forEach((c)=>{
            box(DIV_T, ROW_H, DEPTH, woodUpright, c.x0, rowCy, Z_C);
        });
        cells.forEach((c)=>{
            // warm LED strip along the front underside of the board above
            box(c.w - 0.05, 0.012, 0.02, led, c.cx, CEIL[r] - 0.008, Z_FRONT - 0.03);
            // soft glow on the back panel that fades down from the strip
            const glow = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](c.w - 0.03, 0.34), glowMat);
            glow.position.set(c.cx, CEIL[r] - 0.17, Z_BACK + 0.022);
            barRoot.add(glow);
        });
    });
    // --------------------------------------------------------------------------
    // e. FILLING THE CELLS
    // --------------------------------------------------------------------------
    // ===== TOP ROW (5 cells) ===================================================
    {
        const f = FLOOR[2];
        const c = ROW_CELLS[2];
        // cell 1: white pot with a trailing plant
        pottedPlant(c[0].cx, f, Z_ITEM, 1, true);
        // cell 2: four wood-lidded bean jars (alternating front / back like the photo)
        [
            -0.19,
            -0.065,
            0.06,
            0.185
        ].forEach((dx, i)=>{
            jar(c[1].cx + dx, f, i % 2 ? -6.72 : -6.66);
        });
        // cell 3: gooseneck kettle (left) and French press (right)
        kettle(c[2].cx - 0.07, f, Z_ITEM);
        press(c[2].cx + 0.17, f, Z_ITEM);
        // cell 4: three cups on saucers
        [
            -0.18,
            0,
            0.18
        ].forEach((dx, i)=>{
            cupSet(c[3].cx + dx, f, i % 2 ? -6.66 : -6.7);
        });
        // cell 5: glass cone, cup with dripper, small bush plant
        glassCone(c[4].cx - 0.2, f, Z_ITEM);
        cupWithDripper(c[4].cx - 0.04, f, Z_ITEM);
        pottedPlant(c[4].cx + 0.2, f, Z_ITEM, 0.8);
    }
    // ===== MIDDLE ROW (3 cells) ================================================
    {
        const f = FLOOR[1];
        const c = ROW_CELLS[1];
        // cell 1: eight coffee bags. Four labelled in front, four plain peeking out behind.
        const bags = [
            {
                dx: -0.36,
                kraft: false,
                title: 'ESPRESSO',
                sub: 'Premium Blend',
                h: 0.36
            },
            {
                dx: -0.12,
                kraft: false,
                title: 'HOUSE BLEND',
                sub: 'Premium Coffee',
                h: 0.36
            },
            {
                dx: 0.12,
                kraft: true,
                title: 'ETHIOPIA SIDAMO',
                sub: 'Single Origin',
                h: 0.34
            },
            {
                dx: 0.36,
                kraft: true,
                title: 'KENYA AA',
                sub: 'Single Origin',
                h: 0.34
            }
        ];
        bags.forEach((b)=>{
            // plain bag behind: slightly left and back so its edge shows
            bag(c[0].cx + b.dx - 0.07, f, Z_ITEM - 0.05, b.kraft, null, '', b.h - 0.02);
            // labelled bag in front
            bag(c[0].cx + b.dx, f, Z_ITEM, b.kraft, b.title, b.sub, b.h);
        });
        // cell 2: two cups, pour-over set (black cone), two carafes
        cupSet(c[1].cx - 0.4, f, -6.66, 1.05);
        cupSet(c[1].cx - 0.2, f, -6.7, 1.05);
        pourOver(c[1].cx + 0.02, f, Z_ITEM, M.black);
        carafe(c[1].cx + 0.27, f, -6.66);
        carafe(c[1].cx + 0.42, f, -6.72);
        // cell 3: three syrup bottles, black canister, small bean jar
        bottle(c[2].cx - 0.36, f, Z_ITEM, 'VANILLA');
        bottle(c[2].cx - 0.22, f, Z_ITEM, 'CARAMEL');
        bottle(c[2].cx - 0.08, f, Z_ITEM, 'HAZELNUT');
        canister(c[2].cx + 0.1, f, Z_ITEM, canisterBlack);
        jar(c[2].cx + 0.27, f, Z_ITEM, 0.8);
    }
    // ===== BOTTOM ROW (5 cells) ================================================
    {
        const f = FLOOR[0];
        const c = ROW_CELLS[0];
        // cell 1: four tasting glasses (alternating front / back)
        [
            -0.2,
            -0.07,
            0.06,
            0.19
        ].forEach((dx, i)=>{
            tastingGlass(c[0].cx + dx, f, i % 2 ? -6.72 : -6.66);
        });
        // cell 2: two labelled kraft bags with a plain one behind each
        bag(c[1].cx - 0.19, f, Z_ITEM - 0.05, true, null, '', 0.32);
        bag(c[1].cx - 0.12, f, Z_ITEM, true, 'GUATEMALA ANTIGUA', 'Single Origin', 0.34);
        bag(c[1].cx + 0.05, f, Z_ITEM - 0.05, true, null, '', 0.32);
        bag(c[1].cx + 0.12, f, Z_ITEM, true, 'COLOMBIA SUPREMO', 'Single Origin', 0.34);
        // cell 3: two cup stacks, a stack of two mugs, one small glass cup
        cupStack(c[2].cx - 0.22, f, Z_ITEM, 2, 0.95);
        cupStack(c[2].cx - 0.07, f, Z_ITEM, 2, 0.95);
        mug(c[2].cx + 0.09, f, Z_ITEM);
        mug(c[2].cx + 0.09, f + 0.1, Z_ITEM);
        glassCup(c[2].cx + 0.25, f, Z_ITEM, 0.8);
        // cell 4: two glass pour-over sets and a French press
        pourOver(c[3].cx - 0.2, f, Z_ITEM, M.glass);
        pourOver(c[3].cx - 0.02, f, Z_ITEM, M.glass);
        press(c[3].cx + 0.175, f, Z_ITEM);
        // cell 5: bush plant, black and cream canisters, bean jar
        pottedPlant(c[4].cx - 0.2, f, Z_ITEM, 0.85);
        canister(c[4].cx - 0.03, f, Z_ITEM, canisterBlack, 0.04, 0.12);
        canister(c[4].cx + 0.07, f, Z_ITEM, canisterCream, 0.04, 0.1);
        jar(c[4].cx + 0.2, f, Z_ITEM, 0.8);
    }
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
"[project]/src/three/environments/espressomachine.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildEspressoMachine",
    ()=>buildEspressoMachine
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/builders.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/three/materials.ts [app-client] (ecmascript)");
;
;
;
// ---------- canvas helpers ----------
const SANS = '"Helvetica Neue", Arial, sans-serif';
const MONO = '"DSEG7 Classic", "Courier New", monospace';
function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
}
function toTexture(c, anisotropy = 8) {
    const t = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](c);
    t.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
    t.anisotropy = anisotropy;
    return t;
}
function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}
// ---------- textures ----------
/** Vertical brushed stainless steel with warm reflections from the group lights. */ function makeBrushedSteelTexture() {
    const W = 1024;
    const H = 512;
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d');
    if (!ctx) return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](c);
    const base = ctx.createLinearGradient(0, 0, 0, H);
    base.addColorStop(0, '#8e9296');
    base.addColorStop(0.45, '#cfd2d4');
    base.addColorStop(1, '#80848a');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);
    // brushed streaks
    for(let i = 0; i < 2600; i++){
        const light = Math.random() > 0.5;
        const a = 0.03 + Math.random() * 0.07;
        ctx.fillStyle = light ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
        ctx.fillRect(Math.random() * W, 0, 0.6 + Math.random() * 1.4, H);
    }
    // warm reflections under each group head
    for (const fx of [
        0.2,
        0.5,
        0.8
    ]){
        const g = ctx.createRadialGradient(W * fx, H * 0.35, 0, W * fx, H * 0.35, 230);
        g.addColorStop(0, 'rgba(255,196,120,0.38)');
        g.addColorStop(1, 'rgba(255,196,120,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
    }
    // darker edges
    const v = ctx.createLinearGradient(0, 0, W, 0);
    v.addColorStop(0, 'rgba(0,0,0,0.35)');
    v.addColorStop(0.08, 'rgba(0,0,0,0)');
    v.addColorStop(0.92, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
    return toTexture(c);
}
/** Small black temperature display, e.g. "93.0°C". */ function makeDisplayTexture(text) {
    const c = makeCanvas(256, 70);
    const ctx = c.getContext('2d');
    if (!ctx) return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](c);
    ctx.fillStyle = '#050606';
    rrect(ctx, 2, 2, 252, 66, 10);
    ctx.fill();
    ctx.strokeStyle = '#2a2c2e';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.shadowColor = 'rgba(170,215,255,0.8)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#eaf4ff';
    ctx.font = `600 38px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 37);
    return toTexture(c);
}
/** Four silver programme buttons with cup icons. */ function makeButtonPanelTexture() {
    const c = makeCanvas(512, 128);
    const ctx = c.getContext('2d');
    if (!ctx) return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](c);
    ctx.fillStyle = '#0b0c0d';
    rrect(ctx, 2, 2, 508, 124, 14);
    ctx.fill();
    for(let i = 0; i < 4; i++){
        const x = 14 + i * 122;
        const y = 14;
        const g = ctx.createLinearGradient(0, y, 0, y + 100);
        g.addColorStop(0, '#eceef0');
        g.addColorStop(1, '#a3a7ab');
        ctx.fillStyle = g;
        rrect(ctx, x, y, 110, 100, 10);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.35)';
        ctx.lineWidth = 2;
        ctx.stroke();
        const cx = x + 55;
        ctx.strokeStyle = '#1b1c1e';
        ctx.fillStyle = '#1b1c1e';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        if (i < 3) {
            // cup
            ctx.beginPath();
            ctx.moveTo(cx - 20, y + 48);
            ctx.lineTo(cx + 16, y + 48);
            ctx.quadraticCurveTo(cx + 16, y + 74, cx - 2, y + 74);
            ctx.quadraticCurveTo(cx - 20, y + 74, cx - 20, y + 48);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(cx + 18, y + 57, 8, -Math.PI / 2, Math.PI / 2);
            ctx.stroke();
            // 1 / 2 / 3 dots above the cup
            for(let d = 0; d <= i; d++){
                ctx.beginPath();
                ctx.arc(cx - 6 + d * 12 - i * 6, y + 30, 3.5, 0, Math.PI * 2);
                ctx.fill();
            }
        } else {
            // manual / flush: droplet
            ctx.beginPath();
            ctx.moveTo(cx, y + 24);
            ctx.quadraticCurveTo(cx + 24, y + 54, cx, y + 76);
            ctx.quadraticCurveTo(cx - 24, y + 54, cx, y + 24);
            ctx.fill();
        }
    }
    return toTexture(c);
}
/** Pressure gauge dial. */ function makeGaugeTexture() {
    const S = 256;
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d');
    if (!ctx) return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](c);
    const cx = S / 2;
    const cy = S / 2;
    ctx.fillStyle = '#f4efe4';
    ctx.beginPath();
    ctx.arc(cx, cy, 124, 0, Math.PI * 2);
    ctx.fill();
    const a0 = Math.PI * 0.75;
    const sweep = Math.PI * 1.5;
    // red zone
    ctx.strokeStyle = '#c0322b';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, 100, a0 + sweep * 0.82, a0 + sweep);
    ctx.stroke();
    // ticks
    ctx.strokeStyle = '#1a1a1a';
    for(let i = 0; i <= 20; i++){
        const a = a0 + sweep * i / 20;
        const long = i % 5 === 0;
        ctx.lineWidth = long ? 4 : 2;
        const r1 = long ? 78 : 86;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(a) * 110, cy + Math.sin(a) * 110);
        ctx.stroke();
    }
    ctx.fillStyle = '#1a1a1a';
    ctx.font = `700 22px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('BAR', cx, cy + 62);
    ctx.font = `600 15px ${SANS}`;
    ctx.fillText('PROFESSIONAL', cx, cy - 40);
    // needle (~9 bar)
    const na = a0 + sweep * 0.46;
    ctx.strokeStyle = '#c0322b';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(na) * 18, cy - Math.sin(na) * 18);
    ctx.lineTo(cx + Math.cos(na) * 92, cy + Math.sin(na) * 92);
    ctx.stroke();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fill();
    return toTexture(c);
}
function buildEspressoMachine(barRoot, deps) {
    const { M, TOP, brass, graphite, pointLight } = deps;
    const mx = deps.x ?? -5.1;
    const mz = deps.z ?? -5.85;
    const W = 1.8; // overall width
    const mach = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
    mach.position.set(mx, TOP, mz);
    barRoot.add(mach);
    const { box, cyl } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$builders$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeBuilders"])(mach);
    // ---------- materials ----------
    const steelTex = makeBrushedSteelTexture();
    // no env map in the scene: emissive map keeps the steel bright and warm
    const steel = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshStandardMaterial"]({
        map: steelTex,
        metalness: 0.7,
        roughness: 0.32,
        emissive: 0xffffff,
        emissiveMap: steelTex,
        emissiveIntensity: 0.32
    });
    const body = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x0c0d0f, {
        roughness: 0.26,
        metalness: 0.5
    });
    const handleMat = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$three$2f$materials$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["mat"])(0x0a0a0b, {
        roughness: 0.35,
        metalness: 0.2
    });
    const spotMat = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        color: 0xffe2b0
    });
    const cylR = (rt, rb, h, material, x, y, z, rx = 0, ry = 0, rz = 0, seg = 20)=>{
        const m = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CylinderGeometry"](rt, rb, h, seg), material);
        m.position.set(x, y, z);
        m.rotation.set(rx, ry, rz);
        mach.add(m);
        return m;
    };
    const plane = (w, h, material, x, y, z)=>{
        const m = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PlaneGeometry"](w, h), material);
        m.position.set(x, y, z);
        mach.add(m);
        return m;
    };
    // ---------- layout constants ----------
    const GROUPS = [
        -0.58,
        0,
        0.58
    ];
    const TRAY_TOP = 0.19; // top of the stainless drip tray
    const HOUSING_BOTTOM = 0.62;
    const HOUSING_TOP = 0.92;
    const HOUSING_Z = -0.05; // centre of housing depth
    const FRONT = 0.2; // front face of the housing
    const PANEL_Z = -0.2; // brushed steel back panel
    // ---------- feet ----------
    for (const fx of [
        -0.7,
        0.7
    ]){
        for (const fz of [
            0.0,
            0.3
        ]){
            cyl(0.035, 0.04, 0.04, handleMat, fx, 0.02, fz, null, 14);
        }
    }
    // ---------- stainless drip tray ----------
    box(W, 0.15, 0.36, steel, 0, 0.115, 0.17);
    // black end caps
    for (const sx of [
        -1,
        1
    ]){
        box(0.05, 0.16, 0.38, body, sx * (W / 2 - 0.025), 0.115, 0.17);
    }
    // chrome lip + brass nameplate
    box(W - 0.1, 0.008, 0.012, M.chrome, 0, TRAY_TOP, 0.352);
    box(0.36, 0.035, 0.008, brass, 0, 0.115, 0.364);
    // grille: dark base with chrome slats
    box(W - 0.1, 0.01, 0.3, graphite, 0, TRAY_TOP + 0.005, 0.17);
    {
        const N = 36;
        const slats = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["InstancedMesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["BoxGeometry"](0.014, 0.012, 0.28), M.chrome, N);
        const d = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Object3D"]();
        const span = W - 0.16;
        for(let i = 0; i < N; i++){
            d.position.set(-span / 2 + i * span / (N - 1), TRAY_TOP + 0.012, 0.17);
            d.updateMatrix();
            slats.setMatrixAt(i, d.matrix);
        }
        slats.instanceMatrix.needsUpdate = true;
        mach.add(slats);
    }
    // ---------- back panel + side panels ----------
    box(W - 0.14, 0.43, 0.02, steel, 0, 0.405, PANEL_Z);
    for (const sx of [
        -1,
        1
    ]){
        box(0.07, 0.44, 0.5, body, sx * (W / 2 - 0.035), 0.41, HOUSING_Z);
    }
    // ---------- upper housing ----------
    box(W, HOUSING_TOP - HOUSING_BOTTOM, 0.5, body, 0, (HOUSING_TOP + HOUSING_BOTTOM) / 2, HOUSING_Z);
    // chrome + brass trim along the underside of the housing
    box(W - 0.02, 0.012, 0.01, M.chrome, 0, HOUSING_BOTTOM + 0.004, FRONT + 0.002);
    box(W - 0.06, 0.006, 0.008, brass, 0, HOUSING_BOTTOM + 0.02, FRONT + 0.003);
    // displays + button panels
    const btnTex = makeButtonPanelTexture();
    const btnMat = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        map: btnTex,
        transparent: true
    });
    [
        '93.0°C',
        '92.5°C',
        '93.2°C'
    ].forEach((t, i)=>{
        const gx = GROUPS[i];
        plane(0.13, 0.036, new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
            map: makeDisplayTexture(t),
            transparent: true
        }), gx, 0.86, FRONT + 0.001);
        plane(0.3, 0.075, btnMat, gx, 0.77, FRONT + 0.001);
    });
    // steam knob on the right of the housing
    const knobX = W / 2 - 0.12;
    cylR(0.045, 0.045, 0.02, M.chrome, knobX, 0.78, FRONT + 0.005, Math.PI / 2, 0, 0, 28);
    cylR(0.036, 0.036, 0.03, handleMat, knobX, 0.78, FRONT + 0.02, Math.PI / 2, 0, 0, 28);
    // ---------- cup warmer + gallery rail ----------
    box(W - 0.02, 0.02, 0.5, M.chrome, 0, HOUSING_TOP + 0.01, HOUSING_Z);
    const railY = 1.03;
    const railFront = 0.17;
    const railBack = -0.27;
    const railHalf = W / 2 - 0.05;
    cylR(0.007, 0.007, railHalf * 2, M.chrome, 0, railY, railFront, 0, 0, Math.PI / 2, 8);
    cylR(0.007, 0.007, railHalf * 2, M.chrome, 0, railY, railBack, 0, 0, Math.PI / 2, 8);
    for (const sx of [
        -railHalf,
        railHalf
    ]){
        cylR(0.007, 0.007, railFront - railBack, M.chrome, sx, railY, (railFront + railBack) / 2, Math.PI / 2, 0, 0, 8);
    }
    for (const px of [
        -railHalf,
        -railHalf / 3,
        railHalf / 3,
        railHalf
    ]){
        for (const pz of [
            railFront,
            railBack
        ]){
            cyl(0.007, 0.007, 0.1, M.chrome, px, 0.99, pz, null, 8);
        }
    }
    // cups: lathe-turned profile, instanced (bodies + handles)
    {
        const profile = [
            [
                0,
                0
            ],
            [
                0.024,
                0
            ],
            [
                0.03,
                0.006
            ],
            [
                0.044,
                0.04
            ],
            [
                0.048,
                0.062
            ],
            [
                0.045,
                0.062
            ],
            [
                0.04,
                0.04
            ],
            [
                0.026,
                0.014
            ],
            [
                0,
                0.012
            ]
        ].map(([r, y])=>new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector2"](r, y));
        const cupGeo = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LatheGeometry"](profile, 24);
        const handleGeo = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TorusGeometry"](0.017, 0.0045, 6, 12, Math.PI);
        const rackY = HOUSING_TOP + 0.02;
        const S = 1.1;
        const spots = [];
        for(let i = 0; i < 9; i++){
            const x = -0.78 + i * 0.195;
            spots.push({
                x,
                y: rackY,
                z: -0.15,
                yaw: 0.2 + i * 5 % 3 * 0.15
            });
            spots.push({
                x: x + 0.02,
                y: rackY,
                z: 0.06,
                yaw: -0.3 + i * 7 % 4 * 0.12
            });
        }
        for(let i = 1; i < 8; i++){
            spots.push({
                x: -0.78 + i * 0.195,
                y: rackY + 0.062,
                z: -0.15,
                yaw: 0.1 + i % 3 * 0.2
            });
        }
        const cups = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["InstancedMesh"](cupGeo, M.ceramic, spots.length);
        const handles = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["InstancedMesh"](handleGeo, M.ceramic, spots.length);
        const d = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Object3D"]();
        spots.forEach((s, i)=>{
            d.position.set(s.x, s.y, s.z);
            d.rotation.set(0, s.yaw, 0);
            d.scale.setScalar(S);
            d.updateMatrix();
            cups.setMatrixAt(i, d.matrix);
            d.position.set(s.x + Math.cos(s.yaw) * 0.046 * S, s.y + 0.042 * S, s.z - Math.sin(s.yaw) * 0.046 * S);
            d.rotation.set(0, s.yaw, -Math.PI / 2);
            d.scale.setScalar(S);
            d.updateMatrix();
            handles.setMatrixAt(i, d.matrix);
        });
        cups.instanceMatrix.needsUpdate = true;
        handles.instanceMatrix.needsUpdate = true;
        cups.castShadow = handles.castShadow = true;
        mach.add(cups, handles);
    }
    // ---------- group heads + portafilters ----------
    GROUPS.forEach((gx)=>{
        cyl(0.078, 0.078, 0.09, M.chrome, gx, HOUSING_BOTTOM - 0.045, 0, null, 24); // group head
        cyl(0.064, 0.06, 0.03, M.chrome, gx, 0.51, 0, null, 24); // flare ring
        cyl(0.062, 0.05, 0.05, M.chrome, gx, 0.47, 0, null, 24); // portafilter bell
        // twin spouts
        for (const sx of [
            -0.022,
            0.022
        ]){
            cyl(0.01, 0.007, 0.05, M.chrome, gx + sx, 0.42, 0, null, 10);
        }
        // black handle, angled forward-left like on the real machine
        const pf = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
        pf.position.set(gx, 0.475, 0);
        pf.rotation.y = -0.6;
        pf.add((()=>{
            const neck = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CylinderGeometry"](0.02, 0.026, 0.07, 14), M.chrome);
            neck.rotation.x = Math.PI / 2;
            neck.position.z = 0.07;
            return neck;
        })(), (()=>{
            const grip = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CylinderGeometry"](0.022, 0.014, 0.17, 16), handleMat);
            grip.rotation.x = Math.PI / 2;
            grip.position.z = 0.17;
            return grip;
        })());
        mach.add(pf);
    });
    // warm under-housing spot lights
    for (const sx of [
        -0.84,
        -0.29,
        0.29,
        0.84
    ]){
        cyl(0.012, 0.012, 0.004, spotMat, sx, HOUSING_BOTTOM - 0.002, 0.1, null, 10);
    }
    pointLight(0xffb066, 0.35, 1.6, mx - 0.29, TOP + 0.55, mz + 0.1);
    pointLight(0xffb066, 0.35, 1.6, mx + 0.29, TOP + 0.55, mz + 0.1);
    // ---------- pressure gauge ----------
    {
        const gx = -0.72;
        const gy = 0.31;
        cylR(0.055, 0.055, 0.02, M.chrome, gx, gy, PANEL_Z + 0.02, Math.PI / 2, 0, 0, 28);
        plane(0.09, 0.09, new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
            map: makeGaugeTexture(),
            transparent: true
        }), gx, gy, PANEL_Z + 0.032);
    }
    // ---------- steam wands ----------
    for (const sx of [
        -1,
        1
    ]){
        const wx = sx * 0.76;
        cyl(0.018, 0.018, 0.07, handleMat, wx, HOUSING_BOTTOM - 0.035, 0.08, null, 12); // joint
        const tube = cyl(0.01, 0.01, 0.3, M.chrome, wx, 0.41, 0.08, null, 10);
        tube.rotation.z = sx * -0.06;
        cyl(0.016, 0.012, 0.03, handleMat, wx + sx * 0.018, 0.255, 0.08, null, 10); // tip sleeve
    }
    // shadows for the solid parts (flat screens / lights stay out of the shadow pass)
    mach.traverse((o)=>{
        const m = o;
        if (m.isMesh && !(m.material instanceof __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"])) {
            m.castShadow = true;
            m.receiveShadow = true;
        }
    });
    return mach;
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
"[project]/src/three/environments/waitress.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildWaitress",
    ()=>buildWaitress
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
;
const SERIF = '"Playfair Display", "Cormorant Garamond", Georgia, "Times New Roman", serif';
const HEAD = {
    a: 0.095,
    b: 0.11,
    c: 0.1
};
/** Place an object on the head ellipsoid surface, oriented along the surface normal. */ function onHead(obj, x, y, lift = 0) {
    const z = HEAD.c * Math.sqrt(Math.max(0.02, 1 - (x / HEAD.a) ** 2 - (y / HEAD.b) ** 2));
    obj.position.set(x, y, z + lift);
    const n = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](x / HEAD.a ** 2, y / HEAD.b ** 2, z / HEAD.c ** 2).normalize();
    obj.quaternion.setFromUnitVectors(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](0, 0, 1), n);
}
function makeBubbleTexture(title, sub) {
    const W = 512;
    const H = 230;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    if (!ctx) return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](c);
    const r = 34;
    const bx = 8;
    const by = 8;
    const bw = W - 16;
    const bh = 164;
    ctx.beginPath();
    ctx.moveTo(bx + r, by);
    ctx.lineTo(bx + bw - r, by);
    ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
    ctx.lineTo(bx + bw, by + bh - r);
    ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
    ctx.lineTo(W / 2 + 22, by + bh);
    ctx.lineTo(W / 2, H - 10); // tail
    ctx.lineTo(W / 2 - 22, by + bh);
    ctx.lineTo(bx + r, by + bh);
    ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
    ctx.lineTo(bx, by + r);
    ctx.quadraticCurveTo(bx, by, bx + r, by);
    ctx.closePath();
    ctx.fillStyle = 'rgba(24,18,13,0.94)';
    ctx.fill();
    const gold = ctx.createLinearGradient(0, 0, 0, H);
    gold.addColorStop(0, '#f8e6b0');
    gold.addColorStop(0.5, '#d9b26a');
    gold.addColorStop(1, '#a87c36');
    ctx.strokeStyle = gold;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = gold;
    ctx.font = `600 76px ${SERIF}`;
    ctx.fillText(title, W / 2, 98);
    ctx.fillStyle = '#f0e2c4';
    ctx.font = `italic 400 30px ${SERIF}`;
    ctx.fillText(sub, W / 2, 148);
    const t = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CanvasTexture"](c);
    t.colorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
    t.anisotropy = 4;
    return t;
}
function buildWaitress(root, opts = {}) {
    const { x = 0, y = 0, z = 0, scale = 1, hat = true, greeting = 'Welcome!', subline = 'to Apermum Coffee Bar', voice = false, interval = 8 } = opts;
    // ---------- materials ----------
    const std = (color, rough = 0.8, extra = {})=>new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshStandardMaterial"]({
            color,
            roughness: rough,
            metalness: 0,
            ...extra
        });
    const coat = std(0xf6f3ec, 0.85, {
        emissive: 0x1c1a16,
        emissiveIntensity: 0.6
    });
    const skin = std(0xe9b997, 0.55, {
        emissive: 0x2e1a10,
        emissiveIntensity: 0.5
    });
    const hairM = std(0x2b1a12, 0.55);
    const pants = std(0x24252a, 0.7);
    const shoe = std(0x0d0d0e, 0.4, {
        metalness: 0.2
    });
    const apron = std(0x3a2416, 0.7, {
        emissive: 0x100a06,
        emissiveIntensity: 0.6
    });
    const brass = std(0xc9a15a, 0.3, {
        metalness: 0.65,
        emissive: 0x3d2c0f,
        emissiveIntensity: 0.7
    });
    const button = std(0x111111, 0.3);
    const scarf = std(0x8a2b2b, 0.7);
    const lipM = std(0xc4575a, 0.4);
    const eyeWhite = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        color: 0xf8f8f6
    });
    const iris = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        color: 0x4a2a18
    });
    const pupil = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        color: 0x050505
    });
    const glint = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        color: 0xffffff
    });
    const mouthIn = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        color: 0x5a1a1a
    });
    const teethM = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        color: 0xfffaf0
    });
    const cheekM = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        color: 0xf0907a,
        transparent: true,
        opacity: 0.35,
        depthWrite: false
    });
    // ---------- helpers ----------
    const sph = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SphereGeometry"](1, 24, 16);
    const add = (parent, geo, m, px, py, pz, sx = 1, sy = 1, sz = 1)=>{
        const mesh = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](geo, m);
        mesh.position.set(px, py, pz);
        mesh.scale.set(sx, sy, sz);
        parent.add(mesh);
        return mesh;
    };
    const ball = (parent, m, r, px, py, pz, sx = 1, sy = 1, sz = 1)=>add(parent, sph, m, px, py, pz, r * sx, r * sy, r * sz);
    const cylinder = (parent, m, rt, rb, h, px, py, pz, sz = 1)=>{
        const mesh = add(parent, new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CylinderGeometry"](rt, rb, h, 24), m, px, py, pz);
        mesh.scale.z = sz;
        return mesh;
    };
    // ---------- rig ----------
    const g = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    root.add(g);
    const body = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"](); // yaw toward the camera
    g.add(body);
    // legs + shoes
    for (const sx of [
        -0.075,
        0.075
    ]){
        cylinder(body, pants, 0.06, 0.045, 0.78, sx, 0.4, 0);
        ball(body, shoe, 1, sx, 0.03, 0.03, 0.05, 0.03, 0.09);
    }
    ball(body, pants, 1, 0, 0.78, 0, 0.16, 0.1, 0.11);
    // torso (coat) + breathing
    const torso = cylinder(body, coat, 0.165, 0.15, 0.56, 0, 1.02, 0, 0.72);
    // double-breasted details
    const seam = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["BoxGeometry"](0.004, 0.5, 0.004), std(0xb9b4a8, 0.9));
    seam.position.set(-0.06, 1.03, 0.118);
    body.add(seam);
    for (const bx of [
        -0.045,
        0.045
    ]){
        for (const by of [
            1.2,
            1.1,
            1.0,
            0.9
        ]){
            ball(body, button, 0.011, bx, by, 0.117);
        }
    }
    // brass name badge
    const badge = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["BoxGeometry"](0.055, 0.02, 0.006), brass);
    badge.position.set(0.09, 1.17, 0.113);
    badge.rotation.z = 0.05;
    body.add(badge);
    // apron: front panel + waist band
    const apronFront = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["BoxGeometry"](0.31, 0.39, 0.02), apron);
    apronFront.position.set(0, 0.655, 0.122);
    body.add(apronFront);
    cylinder(body, apron, 0.158, 0.158, 0.035, 0, 0.85, 0, 0.76);
    const apronBrass = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["BoxGeometry"](0.31, 0.008, 0.006), brass);
    apronBrass.position.set(0, 0.835, 0.135);
    body.add(apronBrass);
    // neck, mandarin collar, neckerchief
    cylinder(body, skin, 0.04, 0.045, 0.1, 0, 1.35, 0);
    cylinder(body, coat, 0.062, 0.075, 0.05, 0, 1.31, 0);
    const scarfMesh = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TorusGeometry"](0.066, 0.012, 8, 24), scarf);
    scarfMesh.rotation.x = Math.PI / 2;
    scarfMesh.position.set(0, 1.325, 0);
    body.add(scarfMesh);
    // arms
    const makeArm = (side)=>{
        const shoulder = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
        shoulder.position.set(side * 0.2, 1.25, 0);
        body.add(shoulder);
        ball(shoulder, coat, 0.048, 0, 0, 0);
        cylinder(shoulder, coat, 0.042, 0.036, 0.28, 0, -0.14, 0);
        const elbow = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
        elbow.position.y = -0.28;
        shoulder.add(elbow);
        ball(elbow, coat, 0.037, 0, 0, 0);
        cylinder(elbow, coat, 0.036, 0.032, 0.24, 0, -0.12, 0);
        cylinder(elbow, coat, 0.037, 0.037, 0.03, 0, -0.23, 0); // cuff
        ball(elbow, skin, 1, 0, -0.28, 0, 0.03, 0.042, 0.026); // hand
        return {
            shoulder,
            elbow
        };
    };
    const armR = makeArm(-1); // her right hand (waves)
    const armL = makeArm(1);
    // ---------- head ----------
    const head = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
    head.position.set(0, 1.47, 0);
    body.add(head);
    add(head, sph, skin, 0, 0, 0, HEAD.a, HEAD.b, HEAD.c);
    ball(head, skin, 0.018, 0, -0.012, 0.099, 1, 1, 0.8); // nose
    for (const sx of [
        -1,
        1
    ])ball(head, skin, 0.02, sx * 0.094, -0.005, -0.005, 0.6, 1, 0.8); // ears
    // hair: tilted cap, side locks, low bun
    const hairCap = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SphereGeometry"](1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), hairM);
    hairCap.scale.set(0.102, 0.118, 0.108);
    hairCap.position.set(0, 0, -0.012);
    hairCap.rotation.x = -0.3;
    head.add(hairCap);
    for (const sx of [
        -1,
        1
    ])ball(head, hairM, 1, sx * 0.098, -0.03, -0.015, 0.024, 0.08, 0.05);
    ball(head, hairM, 0.05, 0, -0.03, -0.105);
    // eyes (blink via scale.y)
    const eyeGroups = [];
    for (const sx of [
        -1,
        1
    ]){
        const holder = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
        onHead(holder, sx * 0.038, 0.02, 0.001);
        head.add(holder);
        const eye = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
        holder.add(eye);
        eyeGroups.push(eye);
        const w = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CircleGeometry"](0.019, 20), eyeWhite);
        w.scale.y = 0.85;
        eye.add(w);
        const i = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CircleGeometry"](0.0105, 20), iris);
        i.position.z = 0.0008;
        eye.add(i);
        const p = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CircleGeometry"](0.0055, 16), pupil);
        p.position.z = 0.0016;
        eye.add(p);
        const gl = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CircleGeometry"](0.003, 12), glint);
        gl.position.set(0.0045, 0.0045, 0.0024);
        eye.add(gl);
        // eyebrow
        const bh = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
        onHead(bh, sx * 0.04, 0.058, 0.002);
        head.add(bh);
        const brow = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TorusGeometry"](0.022, 0.0042, 6, 12, Math.PI * 0.7), hairM);
        brow.rotation.z = Math.PI * 0.15 + sx * -0.12;
        bh.add(brow);
        // rosy cheek
        const ch = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
        onHead(ch, sx * 0.064, -0.022, 0.0015);
        head.add(ch);
        ch.add(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CircleGeometry"](0.02, 16), cheekM));
    }
    // smile
    const mouthHolder = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
    onHead(mouthHolder, 0, -0.046, 0.001);
    head.add(mouthHolder);
    const mouth = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
    mouth.scale.set(1, 0.6, 1);
    mouthHolder.add(mouth);
    const inside = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CircleGeometry"](0.031, 24, Math.PI, Math.PI), mouthIn);
    mouth.add(inside);
    const teeth = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CircleGeometry"](0.029, 24, Math.PI, Math.PI), teethM);
    teeth.scale.y = 0.38;
    teeth.position.z = 0.0006;
    mouth.add(teeth);
    const lips = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TorusGeometry"](0.032, 0.0045, 8, 24, Math.PI), lipM);
    lips.rotation.z = Math.PI; // lower half = smile
    lips.position.z = 0.0012;
    mouth.add(lips);
    // chef hat (toque)
    if (hat) {
        cylinder(head, coat, 0.1, 0.1, 0.07, 0, 0.105, 0);
        ball(head, coat, 1, 0, 0.215, 0, 0.125, 0.1, 0.125);
        ball(head, coat, 1, 0.05, 0.255, 0.02, 0.07, 0.06, 0.07);
        ball(head, coat, 1, -0.05, 0.25, -0.02, 0.07, 0.06, 0.07);
        const bandTrim = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TorusGeometry"](0.1, 0.004, 6, 28), brass);
        bandTrim.rotation.x = Math.PI / 2;
        bandTrim.position.y = 0.075;
        head.add(bandTrim);
    }
    // ---------- speech bubble ----------
    const bubbleMat = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SpriteMaterial"]({
        map: makeBubbleTexture(greeting, subline),
        transparent: true,
        opacity: 0,
        depthWrite: false
    });
    const bubble = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Sprite"](bubbleMat);
    bubble.position.set(0, hat ? 2.18 : 1.95, 0);
    bubble.scale.set(0.95, 0.427, 1);
    bubble.visible = false;
    g.add(bubble);
    // shadows
    g.traverse((o)=>{
        const m = o;
        if (m.isMesh && m.material instanceof __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshStandardMaterial"]) {
            m.castShadow = true;
            m.receiveShadow = true;
        }
    });
    // ---------- animation (driven by a sentinel mesh, no render-loop changes) ----------
    let userInteracted = false;
    if (voice && ("TURBOPACK compile-time value", "object") !== 'undefined') {
        window.addEventListener('pointerdown', ()=>userInteracted = true, {
            once: true
        });
        window.addEventListener('keydown', ()=>userInteracted = true, {
            once: true
        });
    }
    const speak = ()=>{
        if (!voice || !userInteracted || ("TURBOPACK compile-time value", "object") === 'undefined' || !('speechSynthesis' in window)) return;
        const u = new SpeechSynthesisUtterance(`${greeting.replace('!', '')} ${subline.replace('Coffee Bar', 'coffee bar')}`);
        u.rate = 1;
        u.pitch = 1.25;
        const v = window.speechSynthesis.getVoices().find((vo)=>/en/i.test(vo.lang) && /female|samantha|zira|google uk english female/i.test(vo.name));
        if (v) u.voice = v;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
    };
    const WAVE_LEN = 2.8;
    const camPos = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"]();
    let t0 = performance.now() / 1000 - interval + 1.0; // first wave ~1 s after load
    let last = performance.now() / 1000;
    let lastCycle = -1;
    let yaw = 0;
    let pitch = 0;
    const wrap = (a)=>Math.atan2(Math.sin(a), Math.cos(a));
    const sentinel = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["BoxGeometry"](0.01, 0.01, 0.01), new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
        transparent: true,
        opacity: 0,
        depthWrite: false
    }));
    sentinel.frustumCulled = false;
    g.add(sentinel);
    sentinel.onBeforeRender = (_renderer, _scene, camera)=>{
        const now = performance.now() / 1000;
        const dt = Math.min(0.1, now - last);
        last = now;
        const k = 1 - Math.exp(-8 * dt);
        // face the camera (body yaw + head pitch)
        camera.getWorldPosition(camPos);
        g.worldToLocal(camPos);
        yaw += wrap(Math.atan2(camPos.x, camPos.z) - yaw) * k;
        body.rotation.y = yaw;
        const horiz = Math.hypot(camPos.x, camPos.z);
        const targetPitch = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MathUtils"].clamp(Math.atan2(camPos.y - 1.47, horiz), -0.3, 0.3);
        pitch += (targetPitch - pitch) * k;
        head.rotation.x = -pitch * 0.8;
        // greeting cycle
        const elapsed = now - t0;
        const cycleIdx = Math.floor(elapsed / interval);
        const p = elapsed - cycleIdx * interval;
        if (cycleIdx !== lastCycle) {
            lastCycle = cycleIdx;
            speak();
        }
        const w = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MathUtils"].clamp(Math.min(p / 0.45, (WAVE_LEN - p) / 0.45, 1), 0, 1);
        // right arm waves, left arm rests
        armR.shoulder.rotation.z = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MathUtils"].lerp(-0.12, -2.55, w);
        armR.shoulder.rotation.x = -0.1 * (1 - w);
        armR.elbow.rotation.z = (-0.35 + Math.sin(now * 10) * 0.45) * w;
        armR.elbow.rotation.x = -0.25 * (1 - w);
        armL.shoulder.rotation.z = 0.12 + Math.sin(now * 1.3) * 0.01;
        armL.elbow.rotation.x = -0.55;
        // smile gets bigger while greeting, gentle head sway, breathing, blink
        mouth.scale.set(1 + 0.12 * w, 0.6 + 0.22 * w, 1);
        head.rotation.z = Math.sin(now * 0.9) * 0.02 + 0.05 * w;
        torso.scale.y = 1 + Math.sin(now * 1.8) * 0.006;
        const bp = now % 3.7;
        const blink = bp < 0.13 ? 1 - Math.sin(bp / 0.13 * Math.PI) * 0.9 : 1;
        eyeGroups.forEach((e)=>e.scale.y = blink);
        // bubble
        bubbleMat.opacity = w;
        bubble.visible = w > 0.01;
        bubble.scale.set(0.95 * (0.85 + 0.15 * w), 0.427 * (0.85 + 0.15 * w), 1);
    };
    return {
        group: g,
        /** trigger the wave + greeting right now */ greet: ()=>{
            t0 = performance.now() / 1000;
        },
        dispose: ()=>{
            root.remove(g);
        }
    };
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
]);})()

//# sourceMappingURL=src_1qw6zvf6ft-_r._.js.map