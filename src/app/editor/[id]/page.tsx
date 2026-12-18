import { Suspense } from "react";
import { CvEditorWorkspace } from "@/components/editor/CvEditorWorkspace";

async function EditorLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CvEditorWorkspace cvId={id} />;
}

export default function EditorByIdPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--surface-bg)] text-sm text-[var(--ink-muted)]">
          Chargement de l&apos;éditeur CVORA…
        </div>
      }
    >
      <EditorLoader params={params} />
    </Suspense>
  );
}
