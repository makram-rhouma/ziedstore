"use client";
import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

/** Liste réordonnable au glisser-déposer (souris, doigt, clavier) — dnd-kit. */
export function Triable<T>({ items, cle, onChange, rendu, className = "" }: {
  items: T[]; cle: (t: T) => string; onChange: (items: T[]) => void; rendu: (t: T, poignee: React.ReactNode) => React.ReactNode; className?: string;
}) {
  const capteurs = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const fin = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const de = items.findIndex((i) => cle(i) === active.id);
    const vers = items.findIndex((i) => cle(i) === over.id);
    onChange(arrayMove(items, de, vers));
  };
  return (
    <DndContext sensors={capteurs} collisionDetection={closestCenter} onDragEnd={fin}>
      <SortableContext items={items.map(cle)} strategy={rectSortingStrategy}>
        <div className={className}>{items.map((i) => <Element key={cle(i)} id={cle(i)}>{(p) => rendu(i, p)}</Element>)}</div>
      </SortableContext>
    </DndContext>
  );
}

function Element({ id, children }: { id: string; children: (poignee: React.ReactNode) => React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const poignee = (
    <button type="button" {...attributes} {...listeners} aria-label="Déplacer" className="grid size-9 cursor-grab touch-none place-items-center rounded-[8px] bg-black/50 text-white active:cursor-grabbing">
      <GripVertical className="size-4" />
    </button>
  );
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 10 : undefined }} className={isDragging ? "scale-[1.03] opacity-90 shadow-2xl" : ""}>
      {children(poignee)}
    </div>
  );
}
