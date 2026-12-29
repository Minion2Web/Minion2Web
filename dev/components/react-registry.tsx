import type { ReactNode } from "react";
import {
  badgeContract,
  buttonContract,
  type ComponentContract,
  dialogContract,
  dropdownContract,
  inputContract,
  separatorContract,
  toastContract,
} from "../../src/core/contracts/index.js";
import type { ComponentCategory, ComponentStatus } from "../../src/core/types/index.js";
import {
  Badge,
  type BadgeSize,
  type BadgeVariant,
  Button,
  type ButtonSize,
  type ButtonVariant,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
  Input,
  type InputSize,
  Separator,
  Toaster,
  toast,
} from "../../src/frameworks/react/index.js";

export type ControlValue = string | boolean;

export interface SelectControlDefinition {
  readonly kind: "select";
  readonly name: string;
  readonly label: string;
  readonly options: readonly string[];
}

export interface BooleanControlDefinition {
  readonly kind: "boolean";
  readonly name: string;
  readonly label: string;
}

export interface TextControlDefinition {
  readonly kind: "text";
  readonly name: string;
  readonly label: string;
  readonly placeholder?: string;
}

export type PropControlDefinition =
  SelectControlDefinition | BooleanControlDefinition | TextControlDefinition;

export interface PropReferenceRow {
  readonly name: string;
  readonly type: string;
  readonly defaultValue: string;
  readonly description: string;
}

export interface ComponentCodeExamples {
  readonly basic: string;
  readonly customized: string;
  readonly importPaths: readonly string[];
  readonly propsReference: readonly PropReferenceRow[];
}

export type PropStateMap = Readonly<Record<string, ControlValue>>;

export interface ComponentRegistryEntry {
  readonly name: string;
  readonly slug: string;
  readonly category: ComponentCategory;
  readonly status: ComponentStatus;
  readonly framework: "react";
  readonly description: string;
  readonly importPath: string;
  readonly contract: ComponentContract;
  readonly defaultProps: PropStateMap;
  readonly controls: readonly PropControlDefinition[];
  readonly renderPreview: (props: PropStateMap) => ReactNode;
  readonly renderStates: () => ReactNode;
  readonly generateCode: (props: PropStateMap) => ComponentCodeExamples;
}

function asString(value: ControlValue | undefined, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function asBoolean(value: ControlValue | undefined, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function formatJsxProps(
  entries: readonly (readonly [string, string | boolean | undefined])[],
): string {
  const parts: string[] = [];
  for (const [key, val] of entries) {
    if (val === undefined || val === "" || val === false) {
      continue;
    }
    if (val === true) {
      parts.push(key);
    } else {
      parts.push(`${key}="${val}"`);
    }
  }
  return parts.length > 0 ? ` ${parts.join(" ")}` : "";
}

export const REACT_COMPONENT_REGISTRY: readonly ComponentRegistryEntry[] = [
  {
    name: "Button",
    slug: "button",
    category: "General",
    status: "stable",
    framework: "react",
    description: buttonContract.description,
    importPath: "minion2web/react/button",
    contract: buttonContract,
    defaultProps: {
      label: "Save changes",
      variant: "primary",
      size: "md",
      disabled: false,
      loading: false,
      id: "lab-button",
      className: "",
    },
    controls: [
      { kind: "text", name: "label", label: "Label", placeholder: "Button label" },
      {
        kind: "select",
        name: "variant",
        label: "Variant",
        options: ["primary", "secondary", "outline", "ghost", "danger"],
      },
      { kind: "select", name: "size", label: "Size", options: ["sm", "md", "lg", "icon"] },
      { kind: "boolean", name: "disabled", label: "Disabled" },
      { kind: "boolean", name: "loading", label: "Loading" },
      { kind: "text", name: "id", label: "HTML id", placeholder: "save-button" },
      {
        kind: "text",
        name: "className",
        label: "className",
        placeholder: "rounded-full px-8 bg-blue-600",
      },
    ],
    renderPreview: (props) => {
      const size = asString(props.size, "md") as ButtonSize;
      const label = asString(props.label, "Save changes");
      return (
        <Button
          id={asString(props.id, "") || undefined}
          variant={asString(props.variant, "primary") as ButtonVariant}
          size={size}
          disabled={asBoolean(props.disabled, false)}
          loading={asBoolean(props.loading, false)}
          className={asString(props.className, "") || undefined}
          aria-label={size === "icon" ? label : undefined}
          data-testid="lab-preview-button"
        >
          {size === "icon" ? "+" : label}
        </Button>
      );
    },
    renderStates: () => (
      <div className="wb-states-grid">
        <div className="wb-state-cell">
          <span className="wb-state-label">Default</span>
          <Button variant="primary">Default</Button>
        </div>
        <div className="wb-state-cell">
          <span className="wb-state-label">Hover</span>
          <Button variant="primary" data-state="hover">
            Hover
          </Button>
        </div>
        <div className="wb-state-cell">
          <span className="wb-state-label">Focus</span>
          <Button variant="primary" data-state="focus">
            Focus
          </Button>
        </div>
        <div className="wb-state-cell">
          <span className="wb-state-label">Active</span>
          <Button variant="primary" data-state="active">
            Active
          </Button>
        </div>
        <div className="wb-state-cell">
          <span className="wb-state-label">Disabled</span>
          <Button variant="primary" disabled>
            Disabled
          </Button>
        </div>
        <div className="wb-state-cell">
          <span className="wb-state-label">Loading</span>
          <Button variant="primary" loading>
            Loading
          </Button>
        </div>
        <div className="wb-state-cell">
          <span className="wb-state-label">Secondary</span>
          <Button variant="secondary">Secondary</Button>
        </div>
        <div className="wb-state-cell">
          <span className="wb-state-label">Outline</span>
          <Button variant="outline">Outline</Button>
        </div>
        <div className="wb-state-cell">
          <span className="wb-state-label">Ghost</span>
          <Button variant="ghost">Ghost</Button>
        </div>
        <div className="wb-state-cell">
          <span className="wb-state-label">Danger</span>
          <Button variant="danger">Delete</Button>
        </div>
      </div>
    ),
    generateCode: (props) => {
      const attrString = formatJsxProps([
        ["id", asString(props.id, "") || undefined],
        ["variant", asString(props.variant, "primary")],
        ["size", asString(props.size, "md")],
        ["disabled", asBoolean(props.disabled, false)],
        ["loading", asBoolean(props.loading, false)],
        ["className", asString(props.className, "") || undefined],
      ]);
      const label = asString(props.label, "Save changes");
      return {
        basic: `<Button${attrString}>\n  ${label}\n</Button>`,
        customized: `<Button\n  variant="primary"\n  className="rounded-full px-8 bg-blue-600 hover:bg-blue-700"\n>\n  Continue\n</Button>`,
        importPaths: [
          'import { Button } from "minion2web/react";',
          'import { Button } from "minion2web/react/button";',
          'import "minion2web/react/styles.css";',
        ],
        propsReference: [
          {
            name: "variant",
            type: '"primary" | "secondary" | "outline" | "ghost" | "danger"',
            defaultValue: '"primary"',
            description: "Visual hierarchy and semantic color variant.",
          },
          {
            name: "size",
            type: '"sm" | "md" | "lg" | "icon"',
            defaultValue: '"md"',
            description: "Control height and horizontal padding token.",
          },
          {
            name: "loading",
            type: "boolean",
            defaultValue: "false",
            description: "Renders inline spinner, sets aria-busy, and disables activation.",
          },
          {
            name: "...props",
            type: "ButtonHTMLAttributes<HTMLButtonElement>",
            defaultValue: 'type="button"',
            description: "Forwards native HTML button attributes, refs, and events.",
          },
        ],
      };
    },
  },
  {
    name: "Input",
    slug: "input",
    category: "Inputs",
    status: "stable",
    framework: "react",
    description: inputContract.description,
    importPath: "minion2web/react/input",
    contract: inputContract,
    defaultProps: {
      placeholder: "Enter workspace slug",
      value: "",
      size: "md",
      disabled: false,
      invalid: false,
      readOnly: false,
      id: "lab-input",
      className: "",
    },
    controls: [
      { kind: "text", name: "placeholder", label: "Placeholder", placeholder: "Placeholder text" },
      { kind: "text", name: "value", label: "Value", placeholder: "Controlled value" },
      { kind: "select", name: "size", label: "Size", options: ["sm", "md", "lg"] },
      { kind: "boolean", name: "disabled", label: "Disabled" },
      { kind: "boolean", name: "invalid", label: "Invalid" },
      { kind: "boolean", name: "readOnly", label: "Read-only" },
      { kind: "text", name: "id", label: "HTML id", placeholder: "workspace-input" },
      { kind: "text", name: "className", label: "className", placeholder: "rounded-full px-4" },
    ],
    renderPreview: (props) => {
      const value = asString(props.value, "");
      return (
        <div style={{ width: "100%", maxWidth: 340 }}>
          <label htmlFor={asString(props.id, "lab-input")} className="wb-field-label">
            Workspace identifier
          </label>
          <Input
            id={asString(props.id, "lab-input")}
            size={asString(props.size, "md") as InputSize}
            placeholder={asString(props.placeholder, "Enter workspace slug")}
            defaultValue={value || undefined}
            key={value}
            disabled={asBoolean(props.disabled, false)}
            invalid={asBoolean(props.invalid, false)}
            readOnly={asBoolean(props.readOnly, false)}
            className={asString(props.className, "") || undefined}
            data-testid="lab-preview-input"
          />
        </div>
      );
    },
    renderStates: () => (
      <div className="wb-states-grid wb-states-grid--wide">
        <div className="wb-state-cell">
          <span className="wb-state-label">Default</span>
          <Input aria-label="Default input" placeholder="Default state" />
        </div>
        <div className="wb-state-cell">
          <span className="wb-state-label">Focus</span>
          <Input aria-label="Focused input" placeholder="Focused state" data-state="focus" />
        </div>
        <div className="wb-state-cell">
          <span className="wb-state-label">Filled</span>
          <Input aria-label="Filled input" defaultValue="minion2web" />
        </div>
        <div className="wb-state-cell">
          <span className="wb-state-label">Disabled</span>
          <Input aria-label="Disabled input" defaultValue="Disabled value" disabled />
        </div>
        <div className="wb-state-cell">
          <span className="wb-state-label">Invalid</span>
          <Input aria-label="Invalid input" defaultValue="invalid value" invalid />
        </div>
        <div className="wb-state-cell">
          <span className="wb-state-label">Read-only</span>
          <Input aria-label="Read-only input" defaultValue="Read-only value" readOnly />
        </div>
      </div>
    ),
    generateCode: (props) => {
      const attrString = formatJsxProps([
        ["id", asString(props.id, "") || undefined],
        ["size", asString(props.size, "md")],
        ["placeholder", asString(props.placeholder, "") || undefined],
        ["disabled", asBoolean(props.disabled, false)],
        ["invalid", asBoolean(props.invalid, false)],
        ["readOnly", asBoolean(props.readOnly, false)],
        ["className", asString(props.className, "") || undefined],
      ]);
      return {
        basic: `<Input${attrString} />`,
        customized: `<Input\n  id="email"\n  type="email"\n  placeholder="name@example.com"\n  className="rounded-none border-zinc-400"\n/>`,
        importPaths: [
          'import { Input } from "minion2web/react";',
          'import { Input } from "minion2web/react/input";',
          'import "minion2web/react/styles.css";',
        ],
        propsReference: [
          {
            name: "size",
            type: '"sm" | "md" | "lg"',
            defaultValue: '"md"',
            description: "Height and text scale token.",
          },
          {
            name: "invalid",
            type: "boolean",
            defaultValue: "false",
            description: "Applies invalid border token and sets aria-invalid='true'.",
          },
          {
            name: "htmlSize",
            type: "number",
            defaultValue: "undefined",
            description: "Maps to native HTML input size attribute.",
          },
          {
            name: "...props",
            type: 'Omit<InputHTMLAttributes<HTMLInputElement>, "size">',
            defaultValue: 'type="text"',
            description: "Forwards native HTML input attributes, refs, and events.",
          },
        ],
      };
    },
  },
  {
    name: "Badge",
    slug: "badge",
    category: "Data Display",
    status: "stable",
    framework: "react",
    description: badgeContract.description,
    importPath: "minion2web/react/badge",
    contract: badgeContract,
    defaultProps: {
      label: "Stable",
      variant: "default",
      size: "md",
      id: "lab-badge",
      className: "",
    },
    controls: [
      { kind: "text", name: "label", label: "Label", placeholder: "Badge text" },
      {
        kind: "select",
        name: "variant",
        label: "Variant",
        options: ["default", "secondary", "outline", "success", "warning", "danger"],
      },
      { kind: "select", name: "size", label: "Size", options: ["sm", "md", "lg"] },
      { kind: "text", name: "id", label: "HTML id", placeholder: "status-badge" },
      {
        kind: "text",
        name: "className",
        label: "className",
        placeholder: "uppercase tracking-wider",
      },
    ],
    renderPreview: (props) => (
      <Badge
        id={asString(props.id, "") || undefined}
        variant={asString(props.variant, "default") as BadgeVariant}
        size={asString(props.size, "md") as BadgeSize}
        className={asString(props.className, "") || undefined}
        data-testid="lab-preview-badge"
      >
        {asString(props.label, "Stable")}
      </Badge>
    ),
    renderStates: () => (
      <div className="wb-states-grid">
        {(["default", "secondary", "outline", "success", "warning", "danger"] as const).map(
          (variant) => (
            <div key={variant} className="wb-state-cell">
              <span className="wb-state-label">{variant}</span>
              <Badge variant={variant}>{variant}</Badge>
            </div>
          ),
        )}
      </div>
    ),
    generateCode: (props) => {
      const attrString = formatJsxProps([
        ["id", asString(props.id, "") || undefined],
        ["variant", asString(props.variant, "default")],
        ["size", asString(props.size, "md")],
        ["className", asString(props.className, "") || undefined],
      ]);
      const label = asString(props.label, "Stable");
      return {
        basic: `<Badge${attrString}>${label}</Badge>`,
        customized: `<Badge variant="success" className="font-mono tracking-tight">\n  v0.1.0\n</Badge>`,
        importPaths: [
          'import { Badge } from "minion2web/react";',
          'import { Badge } from "minion2web/react/badge";',
          'import "minion2web/react/styles.css";',
        ],
        propsReference: [
          {
            name: "variant",
            type: '"default" | "secondary" | "outline" | "success" | "warning" | "danger"',
            defaultValue: '"default"',
            description: "Semantic badge palette.",
          },
          {
            name: "size",
            type: '"sm" | "md" | "lg"',
            defaultValue: '"md"',
            description: "Badge padding and typography scale.",
          },
          {
            name: "...props",
            type: "HTMLAttributes<HTMLSpanElement>",
            defaultValue: "—",
            description: "Forwards native HTML span attributes and ref.",
          },
        ],
      };
    },
  },
  {
    name: "Separator",
    slug: "separator",
    category: "Layout",
    status: "stable",
    framework: "react",
    description: separatorContract.description,
    importPath: "minion2web/react/separator",
    contract: separatorContract,
    defaultProps: {
      orientation: "horizontal",
      decorative: true,
      id: "lab-separator",
      className: "",
    },
    controls: [
      {
        kind: "select",
        name: "orientation",
        label: "Orientation",
        options: ["horizontal", "vertical"],
      },
      { kind: "boolean", name: "decorative", label: "Decorative" },
      { kind: "text", name: "id", label: "HTML id", placeholder: "section-divider" },
      { kind: "text", name: "className", label: "className", placeholder: "bg-zinc-400" },
    ],
    renderPreview: (props) => {
      const orientation = asString(props.orientation, "horizontal") as "horizontal" | "vertical";
      const decorative = asBoolean(props.decorative, true);
      if (orientation === "vertical") {
        return (
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", height: 32 }}>
            <span>Tokens</span>
            <Separator
              id={asString(props.id, "") || undefined}
              orientation="vertical"
              decorative={decorative}
              className={asString(props.className, "") || undefined}
              data-testid="lab-preview-separator"
            />
            <span>Components</span>
          </div>
        );
      }
      return (
        <div style={{ width: "100%", maxWidth: 320, display: "grid", gap: "0.75rem" }}>
          <span>Section A</span>
          <Separator
            id={asString(props.id, "") || undefined}
            orientation="horizontal"
            decorative={decorative}
            className={asString(props.className, "") || undefined}
            data-testid="lab-preview-separator"
          />
          <span>Section B</span>
        </div>
      );
    },
    renderStates: () => (
      <div className="wb-states-grid wb-states-grid--wide">
        <div className="wb-state-cell">
          <span className="wb-state-label">Horizontal (decorative)</span>
          <div style={{ width: "100%", display: "grid", gap: "0.5rem" }}>
            <span>Above</span>
            <Separator orientation="horizontal" decorative />
            <span>Below</span>
          </div>
        </div>
        <div className="wb-state-cell">
          <span className="wb-state-label">Vertical (semantic)</span>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", height: 24 }}>
            <span>Left</span>
            <Separator orientation="vertical" decorative={false} />
            <span>Right</span>
          </div>
        </div>
      </div>
    ),
    generateCode: (props) => {
      const attrString = formatJsxProps([
        ["id", asString(props.id, "") || undefined],
        ["orientation", asString(props.orientation, "horizontal")],
        ["decorative", asBoolean(props.decorative, true) ? undefined : "false"],
        ["className", asString(props.className, "") || undefined],
      ]);
      return {
        basic: `<Separator${attrString} />`,
        customized: `<Separator orientation="vertical" decorative={false} className="h-6" />`,
        importPaths: [
          'import { Separator } from "minion2web/react";',
          'import { Separator } from "minion2web/react/separator";',
          'import "minion2web/react/styles.css";',
        ],
        propsReference: [
          {
            name: "orientation",
            type: '"horizontal" | "vertical"',
            defaultValue: '"horizontal"',
            description: "Axis of the rendered rule.",
          },
          {
            name: "decorative",
            type: "boolean",
            defaultValue: "true",
            description:
              'Uses role="none" when true, or role="separator" + aria-orientation when false.',
          },
        ],
      };
    },
  },
  {
    name: "Dialog",
    slug: "dialog",
    category: "Overlays",
    status: "stable",
    framework: "react",
    description: dialogContract.description,
    importPath: "minion2web/react/dialog",
    contract: dialogContract,
    defaultProps: {
      title: "Confirm deployment",
      description: "Publishing creates an immutable package archive for downstream consumers.",
      triggerLabel: "Open dialog",
      className: "",
    },
    controls: [
      { kind: "text", name: "triggerLabel", label: "Trigger label" },
      { kind: "text", name: "title", label: "Dialog title" },
      { kind: "text", name: "description", label: "Description" },
      { kind: "text", name: "className", label: "Content className" },
    ],
    renderPreview: (props) => (
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" data-testid="lab-preview-dialog-trigger">
            {asString(props.triggerLabel, "Open dialog")}
          </Button>
        </DialogTrigger>
        <DialogContent className={asString(props.className, "") || undefined}>
          <DialogHeader>
            <DialogTitle>{asString(props.title, "Confirm deployment")}</DialogTitle>
            <DialogDescription>
              {asString(
                props.description,
                "Publishing creates an immutable package archive for downstream consumers.",
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button variant="primary">Confirm</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    ),
    renderStates: () => (
      <div className="wb-states-grid">
        <div className="wb-state-cell">
          <span className="wb-state-label">Interactive modal</span>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="primary">Inspect modal</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Modal focus scope</DialogTitle>
                <DialogDescription>
                  Press Escape or activate Close to return focus to the trigger.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Close</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    ),
    generateCode: (props) => ({
      basic: `<Dialog>\n  <DialogTrigger asChild>\n    <Button variant="outline">${asString(props.triggerLabel, "Open dialog")}</Button>\n  </DialogTrigger>\n  <DialogContent>\n    <DialogHeader>\n      <DialogTitle>${asString(props.title, "Confirm deployment")}</DialogTitle>\n      <DialogDescription>${asString(props.description, "")}</DialogDescription>\n    </DialogHeader>\n  </DialogContent>\n</Dialog>`,
      customized: `<DialogContent className="max-w-lg rounded-xl">\n  ...\n</DialogContent>`,
      importPaths: [
        'import { Dialog, DialogTrigger, DialogContent, DialogTitle } from "minion2web/react";',
        'import { Dialog, DialogTrigger, DialogContent, DialogTitle } from "minion2web/react/dialog";',
      ],
      propsReference: [
        {
          name: "open / onOpenChange",
          type: "boolean / (open: boolean) => void",
          defaultValue: "uncontrolled",
          description: "Controlled open state for modal visibility.",
        },
        {
          name: "DialogContent.className",
          type: "string",
          defaultValue: "undefined",
          description: "Merges custom CSS or Tailwind utility classes onto the modal container.",
        },
      ],
    }),
  },
  {
    name: "Dropdown",
    slug: "dropdown",
    category: "Overlays",
    status: "stable",
    framework: "react",
    description: dropdownContract.description,
    importPath: "minion2web/react/dropdown",
    contract: dropdownContract,
    defaultProps: {
      triggerLabel: "Actions",
      className: "",
    },
    controls: [
      { kind: "text", name: "triggerLabel", label: "Trigger label" },
      { kind: "text", name: "className", label: "Content className" },
    ],
    renderPreview: (props) => (
      <Dropdown>
        <DropdownTrigger asChild>
          <Button variant="outline" data-testid="lab-preview-dropdown-trigger">
            {asString(props.triggerLabel, "Actions")}
          </Button>
        </DropdownTrigger>
        <DropdownContent className={asString(props.className, "") || undefined}>
          <DropdownLabel>Component actions</DropdownLabel>
          <DropdownItem>Copy import path</DropdownItem>
          <DropdownItem>Inspect tokens</DropdownItem>
          <DropdownSeparator />
          <DropdownItem disabled>Archive component</DropdownItem>
        </DropdownContent>
      </Dropdown>
    ),
    renderStates: () => (
      <div className="wb-states-grid">
        <div className="wb-state-cell">
          <span className="wb-state-label">Menu with disabled item</span>
          <Dropdown>
            <DropdownTrigger asChild>
              <Button variant="secondary">Open menu</Button>
            </DropdownTrigger>
            <DropdownContent>
              <DropdownItem>First item</DropdownItem>
              <DropdownItem>Second item</DropdownItem>
              <DropdownSeparator />
              <DropdownItem disabled>Disabled item</DropdownItem>
            </DropdownContent>
          </Dropdown>
        </div>
      </div>
    ),
    generateCode: (props) => ({
      basic: `<Dropdown>\n  <DropdownTrigger asChild>\n    <Button variant="outline">${asString(props.triggerLabel, "Actions")}</Button>\n  </DropdownTrigger>\n  <DropdownContent>\n    <DropdownLabel>Component actions</DropdownLabel>\n    <DropdownItem>Copy import path</DropdownItem>\n  </DropdownContent>\n</Dropdown>`,
      customized: `<DropdownContent sideOffset={8} className="min-w-56">\n  ...\n</DropdownContent>`,
      importPaths: [
        'import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem } from "minion2web/react";',
        'import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem } from "minion2web/react/dropdown";',
      ],
      propsReference: [
        {
          name: "open / onOpenChange",
          type: "boolean / (open: boolean) => void",
          defaultValue: "uncontrolled",
          description: "Controls menu open state.",
        },
        {
          name: "DropdownItem.disabled",
          type: "boolean",
          defaultValue: "false",
          description: "Prevents selection and skips item in keyboard navigation.",
        },
      ],
    }),
  },
  {
    name: "Toast",
    slug: "toast",
    category: "Feedback",
    status: "stable",
    framework: "react",
    description: toastContract.description,
    importPath: "minion2web/react/toast",
    contract: toastContract,
    defaultProps: {
      message: "Package archive verified",
      description: "All exports and type declarations resolved cleanly.",
      kind: "default",
    },
    controls: [
      { kind: "text", name: "message", label: "Message" },
      { kind: "text", name: "description", label: "Description" },
      {
        kind: "select",
        name: "kind",
        label: "Notification kind",
        options: ["default", "success", "error", "info", "warning"],
      },
    ],
    renderPreview: (props) => {
      const message = asString(props.message, "Package archive verified");
      const description = asString(props.description, "");
      const kind = asString(props.kind, "default");

      const triggerToast = () => {
        const opts = description ? { description } : undefined;
        if (kind === "success") {
          toast.success(message, opts);
        } else if (kind === "error") {
          toast.error(message, opts);
        } else if (kind === "info") {
          toast.info(message, opts);
        } else if (kind === "warning") {
          toast.warning(message, opts);
        } else {
          toast(message, opts);
        }
      };

      return (
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <Toaster />
          <Button variant="primary" onClick={triggerToast} data-testid="lab-preview-toast-trigger">
            Dispatch toast
          </Button>
          <Button variant="outline" onClick={() => toast.dismiss()}>
            Dismiss all
          </Button>
        </div>
      );
    },
    renderStates: () => (
      <div className="wb-states-grid">
        <div className="wb-state-cell">
          <span className="wb-state-label">Success</span>
          <Button variant="secondary" onClick={() => toast.success("Build succeeded")}>
            Trigger success
          </Button>
        </div>
        <div className="wb-state-cell">
          <span className="wb-state-label">Error</span>
          <Button variant="danger" onClick={() => toast.error("Validation failed")}>
            Trigger error
          </Button>
        </div>
      </div>
    ),
    generateCode: (props) => ({
      basic: `<Toaster />\n<Button onClick={() => toast("${asString(props.message, "Saved")}")}>\n  Dispatch toast\n</Button>`,
      customized: `toast.success("Release verified", {\n  description: "Package artifact passed isolated consumer checks.",\n});`,
      importPaths: [
        'import { Toaster, toast } from "minion2web/react";',
        'import { Toaster, toast } from "minion2web/react/toast";',
      ],
      propsReference: [
        {
          name: "Toaster.position",
          type: '"top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"',
          defaultValue: '"bottom-right"',
          description: "Viewport corner or edge where notifications stack.",
        },
        {
          name: "toast(message, options)",
          type: "(message: ReactNode, options?: ToastOptions) => string | number",
          defaultValue: "—",
          description: "Imperative trigger returning the notification ID.",
        },
      ],
    }),
  },
];

export function getReactComponentBySlug(slug: string): ComponentRegistryEntry | undefined {
  return REACT_COMPONENT_REGISTRY.find((entry) => entry.slug === slug);
}

export function getReactCategories(): readonly ComponentCategory[] {
  const seen = new Set<ComponentCategory>();
  for (const entry of REACT_COMPONENT_REGISTRY) {
    seen.add(entry.category);
  }
  return Array.from(seen);
}
