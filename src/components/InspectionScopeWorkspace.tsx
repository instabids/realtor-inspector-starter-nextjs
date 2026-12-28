"use client";

import { useMemo, useState } from "react";
import { getForm, listForms, visibleQuestions } from "@ohqs/schema";
import { InstaBidsCalculator } from "@instabids/home-calculators/react";

const INSPECTION_PACKS = [
  "roof.repair",
  "roof.replacement",
  "electrical_panel.repair",
  "electrical_panel.replacement",
  "water_heater.repair",
  "water_heater.replacement",
  "hvac.repair",
  "foundation.repair",
  "basement_waterproofing.repair",
  "plumbing.repair",
] as const;

const CALCULATORS = [
  { slug: "roof-squares", label: "Roof Squares" },
  { slug: "btu-hvac-sizing", label: "HVAC BTU Sizing" },
  { slug: "attic-insulation-sizing", label: "Attic Insulation" },
  { slug: "drywall-patch-repair", label: "Drywall Repair" },
] as const;

const NOT_SURE = { en: "Not sure", es: "No estoy seguro" } as const;

export function InspectionScopeWorkspace() {
  const allForms = useMemo(() => listForms(), []);
  const [packId, setPackId] = useState<string>(INSPECTION_PACKS[0]);
  const [lang, setLang] = useState<"en" | "es">("en");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [findingNote, setFindingNote] = useState("");
  const [calcSlug, setCalcSlug] = useState<string>(CALCULATORS[0].slug);

  const form = useMemo(() => getForm(packId), [packId]);
  const questions = useMemo(() => visibleQuestions(packId, answers), [packId, answers]);

  function exportPacket() {
    const clean: Record<string, string> = {};
    for (const q of questions) {
      if (answers[q.id]) clean[q.id] = answers[q.id];
    }
    const payload = {
      schema_version: form.schema_version,
      pack_id: form.pack_id,
      pack_version: form.pack_version,
      language: lang,
      inspection_finding_note: findingNote.trim() || null,
      answers: clean,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inspection-scope-${form.pack_id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Inspection Finding to Written Scope Sheet (OHQS v1)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Translate home-inspection findings into a consistent bilingual scope sheet so every bidder prices the same work. Answers stay in your browser.
            </p>
          </div>
          <div className="no-print flex gap-2">
            <button type="button" onClick={() => setLang("en")} className={`rounded-lg px-3 py-1.5 text-sm font-medium ${lang === "en" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}>
              English
            </button>
            <button type="button" onClick={() => setLang("es")} className={`rounded-lg px-3 py-1.5 text-sm font-medium ${lang === "es" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}>
              Español
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="pack-select" className="block text-sm font-medium text-slate-700">
              Trade &amp; Job Mode ({allForms.length} OHQS forms available)
            </label>
            <select
              id="pack-select"
              value={packId}
              onChange={(e) => {
                setPackId(e.target.value);
                setAnswers({});
              }}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <optgroup label="Common Inspection Items">
                {INSPECTION_PACKS.map((id) => (
                  <option key={id} value={id}>{id}</option>
                ))}
              </optgroup>
              <optgroup label="All 47 OHQS v1 Packs">
                {allForms.map((item) => (
                  <option key={item.pack_id} value={item.pack_id}>
                    {item.pack_id} ({item.job_mode})
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
          <div>
            <label htmlFor="finding-note" className="block text-sm font-medium text-slate-700">
              Inspection Report Item Summary (non-PII)
            </label>
            <input
              id="finding-note"
              type="text"
              value={findingNote}
              onChange={(e) => setFindingNote(e.target.value)}
              placeholder="Example: Damaged valley flashing noted on rear roof slope"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {questions.map((q) => {
            const current = answers[q.id] ?? "";
            return (
              <div key={q.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{q.label[lang]}</div>
                <p className="mt-1 text-sm font-medium text-slate-900">{q.ask[lang]}</p>
                {q.answer.type === "choice" ? (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {q.answer.options.map((opt) => (
                      <button
                        key={opt.en}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt[lang] }))}
                        className={`rounded-lg border px-3 py-1.5 text-sm ${current === opt[lang] ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700"}`}
                      >
                        {opt[lang]}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: NOT_SURE[lang] }))}
                      className={`rounded-lg border px-3 py-1.5 text-sm ${current === NOT_SURE[lang] ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-600"}`}
                    >
                      {NOT_SURE[lang]}
                    </button>
                  </div>
                ) : (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={current}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder={lang === "en" ? "Enter scope detail" : "Ingrese detalle"}
                      className="min-w-[220px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: NOT_SURE[lang] }))}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-600"
                    >
                      {NOT_SURE[lang]}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="no-print mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={() => window.print()} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white">
            Print Scope Packet
          </button>
          <button type="button" onClick={exportPacket} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700">
            Download OHQS JSON
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Keyless Quantity &amp; Sizing Calculators</h2>
        <p className="mt-1 text-sm text-slate-600">
          Estimate material quantities for inspection-flagged areas with zero cookies and attribution off by default.
        </p>
        <div className="no-print mt-4 flex flex-wrap gap-2">
          {CALCULATORS.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setCalcSlug(c.slug)}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${calcSlug === c.slug ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700"}`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="mt-4">
          <InstaBidsCalculator slug={calcSlug} credit="off" maxWidth={760} />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Municipal .gov Permit Lookup Guidance</h2>
        <p className="mt-1 text-sm text-slate-600">
          Building permit rules vary by city, county, and repair scope. Confirm current local permit requirements directly with the city or county building department before starting work.
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <a href="https://instabids.ai/us/building-permits" rel="nofollow noopener noreferrer" target="_blank" className="rounded-lg border border-slate-300 px-3.5 py-2 font-medium text-slate-900 hover:bg-slate-50">
            U.S. Building Permit Reference Directory
          </a>
          <a href="https://instabids.ai/us/scope-checklists/contractor-bid-sheet-builder" rel="nofollow noopener noreferrer" target="_blank" className="rounded-lg border border-slate-300 px-3.5 py-2 font-medium text-slate-900 hover:bg-slate-50">
            Live OHQS Bid-Sheet Reference Builder
          </a>
        </div>
      </section>
    </div>
  );
}
