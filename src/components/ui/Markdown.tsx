import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** react-markdown passe `node` aux composants : on le retire avant de l'envoyer au DOM. */
function sans<T extends object>(p: T): Omit<T, "node"> {
  const r = { ...p } as T & { node?: unknown };
  delete r.node;
  return r;
}

/** Rendu Markdown des pages CMS (HTML brut ignoré par react-markdown : pas d'injection). */
export function Markdown({ children, sombre = false }: { children: string; sombre?: boolean }) {
  const lien = sombre ? "text-or-clair" : "text-or-sombre";
  return (
    <div className="flex flex-col gap-4 leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: (p) => <h2 className="mt-4 text-xl font-bold" {...sans(p)} />,
          h3: (p) => <h3 className="mt-2 text-lg font-semibold" {...sans(p)} />,
          a: (p) => <a className={`${lien} underline underline-offset-4`} {...sans(p)} />,
          ul: (p) => <ul className="list-disc space-y-1 pl-6" {...sans(p)} />,
          ol: (p) => <ol className="list-decimal space-y-1 pl-6" {...sans(p)} />,
          table: (p) => <div className="overflow-x-auto"><table className="w-full border-collapse text-sm" {...sans(p)} /></div>,
          th: (p) => <th className="border-b-2 border-or/60 p-2 text-left font-semibold" {...sans(p)} />,
          td: (p) => <td className="border-b border-black/10 p-2" {...sans(p)} />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
