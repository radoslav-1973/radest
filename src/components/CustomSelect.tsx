import React, { useState, useRef, useEffect } from 'react';

interface ExampleItem {
  id: string;
  title: string;
  group: string;
}

interface CustomExampleSelectProps {
  id?: string;
  activeId: string;
  customId: string;
  groups: readonly string[];
  examples: readonly ExampleItem[];
  onPick: (id: string) => void;
}

export const CustomExampleSelect: React.FC<CustomExampleSelectProps> = ({
  id,
  activeId,
  customId,
  groups,
  examples,
  onPick,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Determine the currently displayed label
  const selectedLabel =
    activeId === customId
      ? 'Paste custom data...'
      : examples.find((ex) => ex.id === activeId)?.title || 'Select an option';

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (val: string) => {
    onPick(val);
    setIsOpen(false);
  };

  return (
    <div className="n3-dropdown" ref={containerRef}>
      <button
        id={id}
        type="button"
        className="n3-trigger"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {selectedLabel}
      </button>

      {isOpen && (
        <ul className="n3-menu" role="listbox">
          {/* Custom option */}
          <li
            role="option"
            aria-selected={activeId === customId}
            className={`n3-item ${activeId === customId ? 'selected' : ''}`}
            onClick={() => handleSelect(customId)}
          >
            Paste custom data...
          </li>

          {/* Grouped options */}
          {groups.map((group) => {
            const groupItems = examples.filter((e) => e.group === group);
            if (groupItems.length === 0) return null;

            return (
              <React.Fragment key={group}>
                <li className="n3-optgroup-label" role="presentation">
                  {group}
                </li>
                {groupItems.map((ex) => (
                  <li
                    key={ex.id}
                    role="option"
                    aria-selected={activeId === ex.id}
                    className={`n3-item ${activeId === ex.id ? 'selected' : ''}`}
                    onClick={() => handleSelect(ex.id)}
                  >
                    {ex.title}
                  </li>
                ))}
              </React.Fragment>
            );
          })}
        </ul>
      )}
    </div>
  );
};
