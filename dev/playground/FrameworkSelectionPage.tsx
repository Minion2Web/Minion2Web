import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Separator,
} from "../../src/frameworks/react/index.js";
import { REACT_COMPONENT_REGISTRY } from "../components/react-registry.js";
import { FRAMEWORK_REGISTRY } from "../framework-registry/index.js";
import { ArrowRightIcon } from "./icons.js";

export interface FrameworkSelectionPageProps {
  onNavigate: (to: string) => void;
}

export function FrameworkSelectionPage({ onNavigate }: FrameworkSelectionPageProps) {
  const availableFrameworks = FRAMEWORK_REGISTRY.filter(
    (entry) => entry.status === "available" && entry.route !== null,
  );
  const plannedFrameworks = FRAMEWORK_REGISTRY.filter(
    (entry) => entry.status !== "available" || entry.route === null,
  );

  return (
    <main className="wb-page">
      <header className="wb-page-header">
        <span className="wb-page-eyebrow">Internal Engineering Workbench</span>
        <h1 className="wb-title">Minion2Web Development Laboratory</h1>
        <p className="wb-subtitle">
          Built with Minion2Web&apos;s own in-house React components. Inspect live implementations,
          verify accessibility and Tailwind CSS v4 overrides, and monitor runtime diagnostics.
        </p>
        <div className="wb-stat-strip">
          <Badge variant="outline" size="sm">
            {availableFrameworks.length} active target
          </Badge>
          <Badge variant="outline" size="sm">
            {REACT_COMPONENT_REGISTRY.length} React components
          </Badge>
          <Badge variant="outline" size="sm">
            {plannedFrameworks.length} planned adapters
          </Badge>
        </div>
      </header>

      <section className="wb-section-block" aria-label="Active framework integrations">
        <h2 className="wb-section-heading">Active Integration</h2>
        {availableFrameworks.map((framework) => {
          const targetRoute = framework.route;
          if (!targetRoute) {
            return null;
          }
          const componentCount = framework.id === "react" ? REACT_COMPONENT_REGISTRY.length : 0;
          return (
            <button
              key={framework.id}
              type="button"
              className="wb-framework-featured-btn"
              data-testid={`framework-card-${framework.id}`}
              onClick={() => onNavigate(targetRoute)}
            >
              <Card variant="outline" className="wb-framework-featured-card">
                <CardHeader>
                  <div className="wb-framework-featured-head">
                    <div className="wb-framework-featured-title">
                      <CardTitle style={{ fontSize: 18 }}>{framework.name}</CardTitle>
                      <Badge variant="success" size="sm">
                        Available
                      </Badge>
                    </div>
                    <span className="wb-framework-featured-cta">
                      Open explorer
                      <ArrowRightIcon size={13} />
                    </span>
                  </div>
                  <CardDescription>{framework.summary}</CardDescription>
                </CardHeader>
                <div style={{ paddingInline: 20 }}>
                  <Separator />
                </div>
                <CardFooter className="wb-mono wb-muted" style={{ paddingTop: 12 }}>
                  <span>Compatibility: {framework.versionCompatibility}</span>
                  <span>{componentCount} registered components</span>
                </CardFooter>
              </Card>
            </button>
          );
        })}
      </section>

      <section aria-label="Planned framework integrations">
        <h2 className="wb-section-heading">Planned Adapters</h2>
        <div className="wb-framework-list">
          {plannedFrameworks.map((framework) => (
            <Card
              key={framework.id}
              aria-disabled="true"
              className="wb-framework-item wb-framework-item--planned"
              data-testid={`framework-card-${framework.id}`}
            >
              <CardHeader>
                <div className="wb-row-between">
                  <CardTitle className="wb-framework-name">{framework.name}</CardTitle>
                  <Badge variant="default" size="sm">
                    Planned
                  </Badge>
                </div>
                <CardDescription>{framework.summary}</CardDescription>
              </CardHeader>
              <CardContent style={{ paddingTop: 0, paddingBottom: 0 }}>
                <Separator />
              </CardContent>
              <CardFooter className="wb-mono wb-muted" style={{ paddingTop: 10 }}>
                <span>{framework.versionCompatibility}</span>
                <span>Not implemented</span>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
