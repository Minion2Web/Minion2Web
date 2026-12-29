import { describe, expect, it } from "vitest";
import {
  getReactComponentBySlug,
  REACT_COMPONENT_REGISTRY,
} from "../../dev/components/react-registry.js";
import { FRAMEWORK_REGISTRY, getFrameworkById } from "../../dev/framework-registry/index.js";
import { parsePathname } from "../../dev/playground/router.js";

describe("Framework and component registries", () => {
  it("marks React as available and future frameworks as planned without fake routes", () => {
    const react = getFrameworkById("react");
    expect(react?.status).toBe("available");
    expect(react?.route).toBe("/react");

    const planned = FRAMEWORK_REGISTRY.filter((f) => f.id !== "react");
    expect(planned.length).toBeGreaterThanOrEqual(6);
    for (const fw of planned) {
      expect(fw.status).toBe("planned");
      expect(fw.route).toBeNull();
    }
  });

  it("registers unique component slugs with core foundation components present", () => {
    const slugs = REACT_COMPONENT_REGISTRY.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const required of ["button", "input", "badge", "separator"]) {
      expect(getReactComponentBySlug(required)).toBeDefined();
    }
  });

  it("parses laboratory routes cleanly", () => {
    expect(parsePathname("/")).toEqual({ kind: "frameworks" });
    expect(parsePathname("/react")).toEqual({ kind: "react-explorer" });
    expect(parsePathname("/react/button")).toEqual({ kind: "react-component", slug: "button" });
    expect(parsePathname("/react/button/preview")).toEqual({
      kind: "react-component-preview",
      slug: "button",
    });
    expect(parsePathname("/unknown/route")).toEqual({
      kind: "not-found",
      pathname: "/unknown/route",
    });
  });
});
