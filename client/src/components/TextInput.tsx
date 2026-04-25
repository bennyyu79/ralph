import { useRef, useEffect } from 'react';

interface TextInputProps {
  x: number;
  y: number;
  onConfirm: (text: string) => void;
  onCancel: () => void;
}

function TextInput({ x, y, onConfirm, onCancel }: TextInputProps) {
  const inputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const getTextInput = () => {
    return inputRef.current ? inputRef.current.innerText : '';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onConfirm(getTextInput().trim());
    } else if (e.key === 'Escape') {
      onCancel();
    }
  };

  const handleBlur = () => {
    const text = getTextInput().trim();
    if (text) {
      onConfirm(text);
    } else {
      onCancel();
    }
  };

  return (
    <div
      ref={inputRef}
      contentEditable
      suppressContentEditableWarning
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      style={{
        position: 'absolute',
        left: `${x}px`,
        top: `${y}px`,
        minWidth: '100px',
        minHeight: '1.5em',
        padding: '4px 8px',
        fontSize: '16px',
        fontFamily: 'system-ui, sans-serif',
        border: '2px solid #3B82F6',
        borderRadius: '4px',
        outline: 'none',
        background: 'transparent',
        zIndex: 30,
        cursor: 'text',
      }}
    />
  );
}

export default TextInput;
