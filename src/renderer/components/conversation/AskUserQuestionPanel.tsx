import { useState } from 'react';
import { MessageCircleQuestion, Check } from 'lucide-react';

interface QuestionOption {
  label: string;
  description?: string;
}

interface Question {
  question: string;
  header?: string;
  options: QuestionOption[];
  multiSelect?: boolean;
}

interface AskUserQuestionPanelProps {
  questions: Question[];
  onAnswer: (answer: string) => void;
}

export function AskUserQuestionPanel({ questions, onAnswer }: AskUserQuestionPanelProps) {
  const [selectedOptions, setSelectedOptions] = useState<Record<number, Set<number>>>({});
  const [customInput, setCustomInput] = useState('');
  const [showCustom, setShowCustom] = useState(false);

  if (!questions || questions.length === 0) return null;

  // For simplicity, handle one question at a time (first unanswered)
  const q = questions[0];
  if (!q?.options?.length) return null;
  const isMulti = q.multiSelect ?? false;
  const selected = selectedOptions[0] ?? new Set<number>();

  const handleOptionClick = (idx: number) => {
    if (isMulti) {
      const next = new Set(selected);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      setSelectedOptions({ ...selectedOptions, 0: next });
      setShowCustom(false);
    } else {
      // Single select: send immediately
      onAnswer(q.options[idx].label);
    }
  };

  const handleCustomSubmit = () => {
    const trimmed = customInput.trim();
    if (trimmed) onAnswer(trimmed);
  };

  const handleMultiSubmit = () => {
    const labels = Array.from(selected).map((i) => q.options[i].label);
    if (labels.length > 0) onAnswer(labels.join(', '));
  };

  return (
    <div style={{
      borderTop: '1px solid var(--border)',
      background: 'var(--card)',
      animation: 'slide-up 0.25s ease-out',
    }}>
      <div style={{ maxWidth: '768px', margin: '0 auto', padding: '16px 20px' }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '12px',
        }}>
          <div style={{
            width: '22px',
            height: '22px',
            borderRadius: '6px',
            background: 'var(--primary-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <MessageCircleQuestion size={12} style={{ color: 'var(--primary)' }} />
          </div>
          {q.header && (
            <span style={{
              fontSize: '10px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--primary)',
              background: 'var(--primary-muted)',
              padding: '2px 6px',
              borderRadius: '4px',
            }}>
              {q.header}
            </span>
          )}
        </div>

        {/* Question text */}
        <div style={{
          fontSize: '13px',
          fontWeight: 500,
          color: 'var(--foreground)',
          marginBottom: '12px',
          lineHeight: 1.5,
        }}>
          {q.question}
        </div>

        {/* Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: showCustom ? '12px' : '0' }}>
          {q.options.map((opt, idx) => {
            const isSelected = selected.has(idx);
            return (
              <button
                key={idx}
                onClick={() => handleOptionClick(idx)}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                  background: isSelected ? 'var(--primary-muted)' : 'var(--background)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  color: 'inherit',
                  transition: 'all 0.15s',
                  width: '100%',
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.borderColor = 'var(--border-strong)';
                    e.currentTarget.style.background = 'var(--muted)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.borderColor = 'var(--border)';
                    e.currentTarget.style.background = 'var(--background)';
                  }
                }}
              >
                {isMulti && (
                  <div style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '4px',
                    border: `1.5px solid ${isSelected ? 'var(--primary)' : 'var(--border-strong)'}`,
                    background: isSelected ? 'var(--primary)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: '1px',
                  }}>
                    {isSelected && <Check size={10} style={{ color: 'white' }} />}
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: '13px',
                    fontWeight: 500,
                    color: 'var(--foreground)',
                    lineHeight: 1.4,
                  }}>
                    {opt.label}
                  </div>
                  {opt.description && (
                    <div style={{
                      fontSize: '11px',
                      color: 'var(--text-tertiary)',
                      marginTop: '2px',
                      lineHeight: 1.4,
                    }}>
                      {opt.description}
                    </div>
                  )}
                </div>
              </button>
            );
          })}

          {/* "Other" option */}
          <button
            onClick={() => setShowCustom(!showCustom)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 12px',
              borderRadius: '8px',
              border: `1px solid ${showCustom ? 'var(--primary)' : 'var(--border)'}`,
              background: showCustom ? 'var(--primary-muted)' : 'var(--background)',
              cursor: 'pointer',
              textAlign: 'left',
              color: 'inherit',
              transition: 'all 0.15s',
              width: '100%',
            }}
            onMouseEnter={(e) => {
              if (!showCustom) {
                e.currentTarget.style.borderColor = 'var(--border-strong)';
                e.currentTarget.style.background = 'var(--muted)';
              }
            }}
            onMouseLeave={(e) => {
              if (!showCustom) {
                e.currentTarget.style.borderColor = 'var(--border)';
                e.currentTarget.style.background = 'var(--background)';
              }
            }}
          >
            <div style={{
              fontSize: '13px',
              fontWeight: 500,
              color: 'var(--text-secondary)',
            }}>
              Other...
            </div>
          </button>
        </div>

        {/* Custom input */}
        {showCustom && (
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              autoFocus
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleCustomSubmit();
                }
              }}
              placeholder="Type your answer..."
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid var(--input-border)',
                background: 'var(--input-bg)',
                color: 'var(--foreground)',
                fontSize: '13px',
                outline: 'none',
              }}
            />
            <button
              onClick={handleCustomSubmit}
              disabled={!customInput.trim()}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                background: customInput.trim() ? 'var(--primary)' : 'var(--send-bg-disabled)',
                color: customInput.trim() ? 'var(--primary-foreground)' : 'var(--send-fg-disabled)',
                fontSize: '12px',
                fontWeight: 500,
                cursor: customInput.trim() ? 'pointer' : 'not-allowed',
              }}
            >
              Send
            </button>
          </div>
        )}

        {/* Multi-select submit */}
        {isMulti && selected.size > 0 && !showCustom && (
          <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={handleMultiSubmit}
              style={{
                padding: '8px 20px',
                borderRadius: '8px',
                border: 'none',
                background: 'var(--primary)',
                color: 'var(--primary-foreground)',
                fontSize: '12px',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              Confirm ({selected.size} selected)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
