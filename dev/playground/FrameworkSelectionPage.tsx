import { REACT_COMPONENT_REGISTRY } from "../components/react-registry.js";
import { FRAMEWORK_REGISTRY } from "../framework-registry/index.js";

export interface FrameworkSelectionPageProps {
  onNavigate: (to: string) => void;
}

export function FrameworkSelectionPage({ onNavigate }: FrameworkSelectionPageProps) {
  return (
    <main className="wb-page">
      <header className="wb-page-header">
        <h1 className="wb-title">Minion2Web Development Laboratory</h1>
        <p className="wb-subtitle">
          Internal engineering workbench for inspecting real component implementations, verifying
          accessibility and styling overrides, and reviewing component diagnostics. Select an
          available framework integration below.
        </p>
      </header>

      <section aria-label="Framework integrations">
        <div className="wb-framework-list">
          {FRAMEWORK_REGISTRY.map((framework) => {
            const isAvailable = framework.status === "available" && framework.route !== null;
            const componentCount = framework.id === "react" ? REACT_COMPONENT_REGISTRY.length : 0;

            if (isAvailable && framework.route) {
              const targetRoute = framework.route;
              return (
                <button
                  key={framework.id}
                  type="button"
                  className="wb-framework-item wb-framework-item--available"
                  data-testid={`framework-card-${framework.id}`}
                  onClick={() => onNavigate(targetRoute)}
                >
                  <div className="wb-row-between">
                    <strong>{framework.name}</strong>
                    <span className="wb-pill wb-pill--available">Available</span>
                  </div>
                  <p className="wb-muted">{framework.summary}</p>
                  <div className="wb-row-between wb-mono">
                    <span>{framework.versionCompatibility}</span>
                    <span>{componentCount} components</span>
                  </div>
                </button>
              );
            }

            return (
              <div
                key={framework.id}
                aria-disabled="true"
                className="wb-framework-item wb-framework-item--planned"
                data-testid={`framework-card-${framework.id}`}
              >
                <div className="wb-row-between">
                  <strong>{framework.name}</strong>
                  <span className="wb-pill wb-pill--planned">Planned</span>
                </div>
                <p className="wb-muted">{framework.summary}</p>
                <div className="wb-row-between wb-mono">
                  <span>{framework.versionCompatibility}</span>
                  <span>Not implemented</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
