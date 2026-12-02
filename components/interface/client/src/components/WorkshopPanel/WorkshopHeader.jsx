import { useActiveSection, useWorkshop } from "../../WorkshopContext";
import "./WorkshopHeader.scss";

export function WorkshopHeader() {
  const { title, sections } = useWorkshop();
  const { activeSection, changeActiveSection } = useActiveSection();

  const index = sections.findIndex((s) => s.id === activeSection.id);
  const current = index + 1;
  const total = sections.length;

  return (
    <header className="workshop-header px-4 pt-3 pb-2 border-bottom">
      <div className="d-flex align-items-center justify-content-between gap-3">
        <div className="d-flex align-items-center gap-3 min-w-0">
          <img src="/docker.svg" alt="" className="workshop-header-logo" />
          <div className="min-w-0">
            <div className="workshop-header-eyebrow">Labspace</div>
            <div className="workshop-header-title text-truncate" title={title}>
              {title}
            </div>
          </div>
        </div>
        <div
          className="workshop-header-count flex-shrink-0"
          aria-label={`Section ${current} of ${total}`}
        >
          <span className="workshop-header-current">{current}</span>
          <span className="workshop-header-total"> / {total}</span>
        </div>
      </div>

      <nav className="workshop-progress mt-3" aria-label="Labspace progress">
        {sections.map((section, i) => (
          <button
            key={section.id}
            type="button"
            className={`workshop-progress-segment${
              i <= index ? " is-complete" : ""
            }${i === index ? " is-current" : ""}`}
            title={`${i + 1}. ${section.title}`}
            aria-label={`Go to section ${i + 1}: ${section.title}`}
            aria-current={i === index ? "step" : undefined}
            onClick={() => changeActiveSection(section.id)}
          />
        ))}
      </nav>
    </header>
  );
}
