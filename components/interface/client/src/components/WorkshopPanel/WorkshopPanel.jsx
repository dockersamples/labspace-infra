import { useActiveSection, useWorkshop } from "../../WorkshopContext";
import { MarkdownRenderer } from "./markdown/MarkdownRenderer";
import { WorkshopHeader } from "./WorkshopHeader";
import { WorkshopNav } from "./WorkshopNav";
import "./WorkshopPanel.scss";

export function WorkshopPanel() {
  const { activeSection, changeActiveSection } = useActiveSection();
  const { sections } = useWorkshop();

  const index = sections.findIndex(
    (section) => section.id === activeSection.id,
  );

  const hasNext = index < sections.length - 1;
  const hasPrev = index > 0;

  return (
    <div className="d-flex flex-column h-100">
      <WorkshopHeader />
      <div className="overflow-auto flex-grow-1">
        <div className="workshop-body p-5 pt-3 pb-3">
          <MarkdownRenderer key={`section-${activeSection.id}`}>
            {activeSection.content}
          </MarkdownRenderer>
        </div>
      </div>

      <footer className="workshop-footer">
        <button
          type="button"
          className="workshop-nav-btn workshop-nav-btn--prev"
          disabled={!hasPrev}
          onClick={() => changeActiveSection(sections[index - 1].id)}
        >
          <span className="material-symbols-outlined">arrow_back</span>
          <span>Previous</span>
        </button>

        <WorkshopNav />

        <button
          type="button"
          className="workshop-nav-btn workshop-nav-btn--next"
          disabled={!hasNext}
          onClick={() => changeActiveSection(sections[index + 1].id)}
        >
          <span>Next</span>
          <span className="material-symbols-outlined">arrow_forward</span>
        </button>
      </footer>
    </div>
  );
}
