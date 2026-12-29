import { Component, type ErrorInfo, type ReactNode } from "react";
import { diagnosticsStore } from "./diagnostics-store.js";

export interface ComponentErrorBoundaryProps {
  componentSlug: string;
  resetKey: string;
  children: ReactNode;
}

interface ComponentErrorBoundaryState {
  error: Error | null;
}

export class ComponentErrorBoundary extends Component<
  ComponentErrorBoundaryProps,
  ComponentErrorBoundaryState
> {
  override state: ComponentErrorBoundaryState = {
    error: null,
  };

  static getDerivedStateFromError(error: Error): ComponentErrorBoundaryState {
    return { error };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    const firstFrame = errorInfo.componentStack
      ?.split("\n")
      .map((line) => line.trim())
      .find((line) => line.length > 0);

    diagnosticsStore.record({
      severity: "error",
      source: "error-boundary",
      componentSlug: this.props.componentSlug,
      message: error.message || "React render error",
      stack: [error.stack, errorInfo.componentStack].filter(Boolean).join("\n"),
      sourceLocation: firstFrame,
    });
  }

  override componentDidUpdate(prevProps: ComponentErrorBoundaryProps): void {
    if (
      this.state.error !== null &&
      (prevProps.resetKey !== this.props.resetKey ||
        prevProps.componentSlug !== this.props.componentSlug)
    ) {
      this.setState({ error: null });
    }
  }

  private handleReset = (): void => {
    this.setState({ error: null });
  };

  override render(): ReactNode {
    if (this.state.error) {
      return (
        <div role="alert" className="wb-error-fallback" data-testid="component-error-fallback">
          <div className="wb-error-fallback__header">
            <span className="wb-status-dot wb-status-dot--error" />
            <strong>Render failure in {this.props.componentSlug}</strong>
          </div>
          <p className="wb-error-fallback__message">{this.state.error.message}</p>
          <button type="button" className="wb-btn wb-btn--secondary" onClick={this.handleReset}>
            Reset preview boundary
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
