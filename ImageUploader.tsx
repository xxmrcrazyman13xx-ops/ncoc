import { useRef, useState, type ChangeEvent } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';

interface ImageUploaderProps {
  label: string;
  value?: string;
  token: string;
  onChange: (nextUrl: string) => void;
  compact?: boolean;
  square?: boolean;
}

export function ImageUploader({
  label,
  value = '',
  token,
  onChange,
  compact = false,
  square = false,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    if (!file.type.startsWith('image/')) {
      setError('Please select a PNG, JPG, WEBP, or GIF image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5 MB.');
      return;
    }

    setError('');
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      onChange(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload photo.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-neutral-700">{label}</span>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 text-[11px] text-red-600 hover:text-red-700 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" aria-hidden="true" />
            Remove
          </button>
        )}
      </div>

      <div className={`flex items-center gap-3 ${compact ? '' : 'p-2.5 bg-white border border-neutral-200 rounded-sm'}`}>
        <div
          className={`${
            square ? 'w-14 h-14' : compact ? 'w-16 h-11' : 'w-20 h-14'
          } rounded-sm bg-neutral-100 border border-neutral-200 overflow-hidden flex items-center justify-center shrink-0`}
        >
          {value ? (
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            <ImagePlus className="w-4 h-4 text-neutral-400" aria-hidden="true" />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-white rounded-sm cursor-pointer disabled:opacity-60"
              style={{ backgroundColor: 'var(--occ-accent, #4E6E58)' }}
            >
              <Upload className="w-3 h-3" aria-hidden="true" />
              {uploading ? 'Uploading...' : value ? 'Replace Photo' : 'Attach Photo'}
            </button>
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/uploads/... or https://..."
            className="w-full px-2 py-1 text-[11px] border border-neutral-300 rounded-sm bg-white"
          />
        </div>
      </div>

      {error && <p className="text-[11px] text-red-600">{error}</p>}
    </div>
  );
}
