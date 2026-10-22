(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
(()=>{"use strict";return[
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
]})(),
"[project]/src/components/Viewport.tsx [app-client] (ecmascript)", ((__turbopack_context__, module, exports) => {

if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=src_1_dckxd_fpnhx._.js.map