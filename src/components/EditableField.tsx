import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, X, Edit2 } from 'lucide-react';

interface EditableFieldProps {
  value: string;
  onSave: (newValue: string) => void;
  isEditing: boolean;
  type?: 'text' | 'textarea' | 'url';
  className?: string;
  label?: string;
  multiline?: boolean;
}

export const EditableField: React.FC<EditableFieldProps> = ({
  value,
  onSave,
  isEditing,
  type = 'text',
  className = "",
  label,
  multiline = false
}) => {
  const [localValue, setLocalValue] = useState(value);
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    if (isFocused && multiline && textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [localValue, isFocused, multiline]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setLocalValue(base64String);
        onSave(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (items) {
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            const reader = new FileReader();
            reader.onloadend = () => {
              const base64String = reader.result as string;
              setLocalValue(base64String);
              onSave(base64String);
            };
            reader.readAsDataURL(blob);
          }
        }
      }
    }
  };

  if (!isEditing) {
    return <span className={className}>{value}</span>;
  }

  const handleBlur = (e: React.FocusEvent) => {
    // Check if we are clicking on one of the action buttons
    // If we are, don't trigger the auto-save blur logic
    if (e.relatedTarget instanceof HTMLElement) {
      if (e.relatedTarget.closest('button')) {
        return;
      }
    }
    
    onSave(localValue);
    setTimeout(() => setIsFocused(false), 200);
  };

  const handleSave = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onSave(localValue);
    setIsFocused(false);
  };

  const isImageField = label?.toLowerCase().includes('url') || label?.toLowerCase().includes('avatar') || label?.toLowerCase().includes('image');

  return (
    <div className="relative group w-full" onPaste={handlePaste}>
      {isFocused ? (
        <div className="flex flex-col gap-2 w-full">
          {multiline ? (
            <textarea
              ref={textareaRef}
              value={localValue}
              onChange={(e) => setLocalValue(e.target.value)}
              className={`${className} w-full bg-card text-ink border border-accent/40 rounded p-2 focus:outline-none focus:ring-1 focus:ring-accent/40 min-h-[100px] resize-none`}
              autoFocus
              onBlur={handleBlur}
            />
          ) : (
            <div className="flex flex-col gap-2">
              <input
                type={type}
                value={localValue}
                onChange={(e) => setLocalValue(e.target.value)}
                className={`${className} w-full bg-card text-ink border border-accent/40 rounded p-2 focus:outline-none focus:ring-1 focus:ring-accent/40`}
                autoFocus
                onBlur={handleBlur}
                placeholder={isImageField ? "Paste image link or use button below" : ""}
              />
              {isImageField && (
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()} // Prevent blur
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 py-2 bg-muted text-accent text-[10px] uppercase font-bold tracking-widest rounded border border-muted hover:border-accent/40 transition-all"
                    >
                      Upload from Device
                    </button>
                    {localValue && (
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => { setLocalValue(''); onSave(''); }}
                        className="px-3 py-2 bg-red-900/20 text-red-400 text-[10px] uppercase font-bold tracking-widest rounded border border-red-900/40 hover:bg-red-900/40 transition-all"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <p className="text-[9px] text-dim/60 italic">Tip: Paste or upload images. Use URLs for high-res files to avoid storage limits.</p>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileChange} 
                  />
                </div>
              )}
            </div>
          )}
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => { setLocalValue(value); setIsFocused(false); }}
              className="p-1 rounded bg-muted hover:bg-muted/80 text-dim transition-colors"
            >
              <X size={14} />
            </button>
            <button
              onClick={handleSave}
              className="p-1 rounded bg-accent text-black hover:bg-accent/90 transition-colors"
            >
              <Check size={14} />
            </button>
          </div>
        </div>
      ) : (
        <div 
          onClick={() => setIsFocused(true)}
          className={`cursor-pointer hover:bg-accent/5 p-1 -m-1 rounded transition-colors relative ${className}`}
        >
          {value ? (
            isImageField ? (
              <span className="truncate block max-w-full text-[10px] opacity-40">
                {value.startsWith('data:') ? 'Local Image Data' : value}
              </span>
            ) : (
              value
            )
          ) : (
            <span className="text-gray-400 italic">Empty {label}</span>
          )}
          <div className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity">
             <Edit2 size={12} className="text-accent" />
          </div>
        </div>
      )}
    </div>
  );
};
