import { useState, type ElementType, type KeyboardEvent, type MouseEvent } from 'react';

interface EditableTextProps {
  value: string;
  as?: ElementType;
  className?: string;
  inlineEditEnabled?: boolean;
  onSave?: (nextValue: string) => void;
  multiline?: boolean;
}

export function EditableText({
  value,
  as: Tag = 'span',
  className = '',
  inlineEditEnabled = false,
  onSave,
  multiline = false,
}: EditableTextProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  if (!inlineEditEnabled || !onSave) {
    return <Tag className={className}>{value}</Tag>;
  }

  if (editing) {
    const commit = () => {
      setEditing(false);
      if (draft !== value) {
        onSave(draft);
      }
    };

    if (multiline) {
      return (
        <textarea
          autoFocus
          rows={3}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setDraft(value);
              setEditing(false);
            }
          }}
          className={`${className} w-full bg-white text-neutral-900 border border-[#4E6E58] rounded-sm px-2 py-1 outline-none`}
        />
      );
    }

    return (
      <input
        autoFocus
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') {
            setDraft(value);
            setEditing(false);
          }
        }}
        className={`${className} w-full bg-white text-neutral-900 border border-[#4E6E58] rounded-sm px-2 py-0.5 outline-none`}
      />
    );
  }

  return (
    <Tag
      role="button"
      tabIndex={0}
      title="Click to edit text (Developer Edit Mode)"
      onClick={(e: MouseEvent) => {
        e.stopPropagation();
        setDraft(value);
        setEditing(true);
      }}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setDraft(value);
          setEditing(true);
        }
      }}
      className={`${className} outline-1 outline-dashed outline-[#4E6E58]/50 hover:outline-[#4E6E58] rounded-[2px] cursor-text transition-all`}
    >
      {value}
    </Tag>
  );
}
