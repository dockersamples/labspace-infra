import { useEffect, useRef, useState } from "react";
import { useActiveSection, useWorkshop } from "../../WorkshopContext";
import "./WorkshopNav.scss";

export function WorkshopNav() {
  const { sections } = useWorkshop();
  const { activeSection, changeActiveSection } = useActiveSection();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const activeIndex = sections.findIndex((s) => s.id === activeSection.id);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e) => {
      if (!containerRef.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Make sure the active item is visible when the menu opens
  useEffect(() => {
    if (!open) return;
    containerRef.current
      ?.querySelector(".workshop-nav-item.is-active")
      ?.scrollIntoView({ block: "nearest" });
  }, [open]);

  return (
    <div className="workshop-nav" ref={containerRef}>
      <button
        type="button"
        className={`workshop-nav-toggle${open ? " is-open" : ""}`}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="workshop-nav-toggle-index">{activeIndex + 1}</span>
        <span className="workshop-nav-toggle-title">{activeSection.title}</span>
        <span className="material-symbols-outlined workshop-nav-toggle-caret">
          unfold_more
        </span>
      </button>

      {open && (
        <div className="workshop-nav-menu" role="menu">
          {sections.map((section, index) => {
            const isActive = section.id === activeSection.id;
            return (
              <button
                key={section.id}
                type="button"
                role="menuitem"
                className={`workshop-nav-item${isActive ? " is-active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                onClick={() => {
                  setOpen(false);
                  changeActiveSection(section.id);
                }}
              >
                <span className="workshop-nav-item-index">{index + 1}</span>
                <span className="workshop-nav-item-title">{section.title}</span>
                {isActive && (
                  <span className="material-symbols-outlined workshop-nav-item-check">
                    check
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
