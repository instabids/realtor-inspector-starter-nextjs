import { InspectionScopeWorkspace } from "@/components/InspectionScopeWorkspace";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Realtor &amp; Home Inspector Scope Portal
        </h1>
        <p className="mt-2 max-w-2xl text-base text-slate-600">
          Open-source Next.js template for turning home-inspection items into structured bilingual OHQS scope packets, material sizing calculations, and municipal .gov permit references.
        </p>
      </header>
      <InspectionScopeWorkspace />
    </main>
  );
}
