import type { ReactNode } from "react";
import {
  badgeContract,
  buttonContract,
  type ComponentContract,
  cardContract,
  codeBlockContract,
  dialogContract,
  dropdownContract,
  inputContract,
  kbdContract,
  selectContract,
  separatorContract,
  sidebarContract,
  switchContract,
  tableContract,
  tabsContract,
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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  type CardVariant,
  CodeBlock,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockTitle,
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
  Kbd,
  Select,
  type SelectSize,
  Separator,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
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
  {
    name: "Card",
    slug: "card",
    category: "Layout",
    status: "stable",
    framework: "react",
    description: cardContract.description,
    importPath: "minion2web/react/card",
    contract: cardContract,
    defaultProps: {
      variant: "default",
      title: "Build Status",
      description: "Isolated consumer verification passed.",
      body: "All subpath exports and CSS tokens compiled cleanly.",
      className: "",
    },
    controls: [
      {
        kind: "select",
        name: "variant",
        label: "Variant",
        options: ["default", "subtle", "outline"],
      },
      { kind: "text", name: "title", label: "Title" },
      { kind: "text", name: "description", label: "Description" },
      { kind: "text", name: "body", label: "Body copy" },
      { kind: "text", name: "className", label: "className", placeholder: "max-w-sm shadow-sm" },
    ],
    renderPreview: (props) => (
      <Card
        variant={asString(props.variant, "default") as CardVariant}
        className={asString(props.className, "") || undefined}
        style={{ width: 340, maxWidth: "100%" }}
        data-testid="lab-preview-card"
      >
        <CardHeader>
          <CardTitle>{asString(props.title, "Build Status")}</CardTitle>
          <CardDescription>
            {asString(props.description, "Isolated consumer verification passed.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="wb-muted">
            {asString(props.body, "All subpath exports and CSS tokens compiled cleanly.")}
          </p>
        </CardContent>
      </Card>
    ),
    renderStates: () => (
      <div className="wb-states-grid wb-states-grid--wide">
        {(["default", "subtle", "outline"] as const).map((variant) => (
          <Card key={variant} variant={variant}>
            <CardHeader>
              <CardTitle>{variant}</CardTitle>
              <CardDescription>Card variant=&quot;{variant}&quot;</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="wb-muted">Composable container surface.</p>
            </CardContent>
          </Card>
        ))}
      </div>
    ),
    generateCode: (props) => ({
      basic: `<Card${formatJsxProps([
        ["variant", asString(props.variant, "default")],
        ["className", asString(props.className, "") || undefined],
      ])}>\n  <CardHeader>\n    <CardTitle>${asString(props.title, "Build Status")}</CardTitle>\n    <CardDescription>${asString(props.description, "Isolated consumer verification passed.")}</CardDescription>\n  </CardHeader>\n  <CardContent>\n    <p>${asString(props.body, "All subpath exports and CSS tokens compiled cleanly.")}</p>\n  </CardContent>\n</Card>`,
      customized: `<Card variant="outline" className="max-w-md rounded-xl">\n  <CardHeader>\n    <CardTitle>Release Checklist</CardTitle>\n  </CardHeader>\n</Card>`,
      importPaths: [
        'import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "minion2web/react";',
        'import { Card, CardHeader, CardTitle, CardContent } from "minion2web/react/card";',
      ],
      propsReference: [
        {
          name: "variant",
          type: '"default" | "subtle" | "outline"',
          defaultValue: '"default"',
          description: "Surface fill and border style.",
        },
        {
          name: "...props",
          type: "HTMLAttributes<HTMLDivElement>",
          defaultValue: "—",
          description: "Forwards native HTML div attributes and refs.",
        },
      ],
    }),
  },
  {
    name: "Switch",
    slug: "switch",
    category: "Inputs",
    status: "stable",
    framework: "react",
    description: switchContract.description,
    importPath: "minion2web/react/switch",
    contract: switchContract,
    defaultProps: {
      checked: true,
      disabled: false,
      label: "Enable strict mode",
      className: "",
    },
    controls: [
      { kind: "boolean", name: "checked", label: "Checked" },
      { kind: "boolean", name: "disabled", label: "Disabled" },
      { kind: "text", name: "label", label: "Label" },
      { kind: "text", name: "className", label: "className" },
    ],
    renderPreview: (props) => (
      <label
        htmlFor="lab-preview-switch-input"
        className="inline-flex items-center gap-2.5 cursor-pointer text-sm"
      >
        <Switch
          id="lab-preview-switch-input"
          checked={asBoolean(props.checked, true)}
          disabled={asBoolean(props.disabled, false)}
          className={asString(props.className, "") || undefined}
          onChange={() => {}}
          data-testid="lab-preview-switch"
        />
        <span>{asString(props.label, "Enable strict mode")}</span>
      </label>
    ),
    renderStates: () => (
      <div className="wb-states-grid">
        <Card className="wb-state-cell">
          <span className="wb-state-label">Unchecked</span>
          <Switch aria-label="Unchecked switch" />
        </Card>
        <Card className="wb-state-cell">
          <span className="wb-state-label">Checked</span>
          <Switch aria-label="Checked switch" defaultChecked />
        </Card>
        <Card className="wb-state-cell">
          <span className="wb-state-label">Disabled Off</span>
          <Switch aria-label="Disabled off switch" disabled />
        </Card>
        <Card className="wb-state-cell">
          <span className="wb-state-label">Disabled On</span>
          <Switch aria-label="Disabled on switch" defaultChecked disabled />
        </Card>
      </div>
    ),
    generateCode: (props) => ({
      basic: `<Switch${formatJsxProps([
        ["checked", asBoolean(props.checked, true)],
        ["disabled", asBoolean(props.disabled, false)],
        ["className", asString(props.className, "") || undefined],
      ])} aria-label="${asString(props.label, "Enable strict mode")}" />`,
      customized: `<Switch defaultChecked aria-label="Notifications" />`,
      importPaths: [
        'import { Switch } from "minion2web/react";',
        'import { Switch } from "minion2web/react/switch";',
      ],
      propsReference: [
        {
          name: "checked / defaultChecked",
          type: "boolean",
          defaultValue: "false",
          description: "Controlled or uncontrolled toggle state.",
        },
        {
          name: "...props",
          type: 'Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role">',
          defaultValue: "—",
          description: "Native checkbox attributes with role='switch'.",
        },
      ],
    }),
  },
  {
    name: "Select",
    slug: "select",
    category: "Inputs",
    status: "stable",
    framework: "react",
    description: selectContract.description,
    importPath: "minion2web/react/select",
    contract: selectContract,
    defaultProps: {
      size: "md",
      invalid: false,
      disabled: false,
      className: "",
    },
    controls: [
      { kind: "select", name: "size", label: "Size", options: ["sm", "md", "lg"] },
      { kind: "boolean", name: "invalid", label: "Invalid" },
      { kind: "boolean", name: "disabled", label: "Disabled" },
      { kind: "text", name: "className", label: "className" },
    ],
    renderPreview: (props) => (
      <div style={{ width: 260, maxWidth: "100%" }}>
        <Select
          aria-label="Target framework"
          size={asString(props.size, "md") as SelectSize}
          invalid={asBoolean(props.invalid, false)}
          disabled={asBoolean(props.disabled, false)}
          className={asString(props.className, "") || undefined}
          defaultValue="react"
          data-testid="lab-preview-select"
        >
          <option value="react">React 19</option>
          <option value="vue">Vue (planned)</option>
          <option value="svelte">Svelte (planned)</option>
        </Select>
      </div>
    ),
    renderStates: () => (
      <div className="wb-states-grid wb-states-grid--wide">
        <Card className="wb-state-cell">
          <span className="wb-state-label">Small</span>
          <Select size="sm" aria-label="Small select" defaultValue="a">
            <option value="a">Option A</option>
          </Select>
        </Card>
        <Card className="wb-state-cell">
          <span className="wb-state-label">Medium</span>
          <Select size="md" aria-label="Medium select" defaultValue="a">
            <option value="a">Option A</option>
          </Select>
        </Card>
        <Card className="wb-state-cell">
          <span className="wb-state-label">Invalid</span>
          <Select invalid aria-label="Invalid select" defaultValue="a">
            <option value="a">Invalid choice</option>
          </Select>
        </Card>
      </div>
    ),
    generateCode: (props) => ({
      basic: `<Select${formatJsxProps([
        ["size", asString(props.size, "md")],
        ["invalid", asBoolean(props.invalid, false)],
        ["disabled", asBoolean(props.disabled, false)],
      ])} aria-label="Target framework">\n  <option value="react">React 19</option>\n</Select>`,
      customized: `<Select className="rounded-lg">\n  <option value="stable">Stable</option>\n</Select>`,
      importPaths: [
        'import { Select } from "minion2web/react";',
        'import { Select } from "minion2web/react/select";',
      ],
      propsReference: [
        {
          name: "size",
          type: '"sm" | "md" | "lg"',
          defaultValue: '"md"',
          description: "Control height and padding token.",
        },
        {
          name: "invalid",
          type: "boolean",
          defaultValue: "false",
          description: "Applies danger border and syncs aria-invalid.",
        },
      ],
    }),
  },
  {
    name: "Kbd",
    slug: "kbd",
    category: "Data Display",
    status: "stable",
    framework: "react",
    description: kbdContract.description,
    importPath: "minion2web/react/kbd",
    contract: kbdContract,
    defaultProps: {
      label: "Cmd + K",
      className: "",
    },
    controls: [
      { kind: "text", name: "label", label: "Key label" },
      { kind: "text", name: "className", label: "className" },
    ],
    renderPreview: (props) => (
      <Kbd className={asString(props.className, "") || undefined} data-testid="lab-preview-kbd">
        {asString(props.label, "Cmd + K")}
      </Kbd>
    ),
    renderStates: () => (
      <div className="wb-states-grid">
        {["/", "Esc", "Enter", "Shift + Tab"].map((key) => (
          <Card key={key} className="wb-state-cell">
            <span className="wb-state-label">Keycap</span>
            <Kbd>{key}</Kbd>
          </Card>
        ))}
      </div>
    ),
    generateCode: (props) => ({
      basic: `<Kbd>${asString(props.label, "Cmd + K")}</Kbd>`,
      customized: `<Kbd className="px-2">Ctrl + P</Kbd>`,
      importPaths: [
        'import { Kbd } from "minion2web/react";',
        'import { Kbd } from "minion2web/react/kbd";',
      ],
      propsReference: [
        {
          name: "...props",
          type: "HTMLAttributes<HTMLElement>",
          defaultValue: "—",
          description: "Forwards native HTML attributes to <kbd>.",
        },
      ],
    }),
  },
  {
    name: "Tabs",
    slug: "tabs",
    category: "Navigation",
    status: "stable",
    framework: "react",
    description: tabsContract.description,
    importPath: "minion2web/react/tabs",
    contract: tabsContract,
    defaultProps: {
      defaultValue: "overview",
    },
    controls: [
      {
        kind: "select",
        name: "defaultValue",
        label: "Default tab",
        options: ["overview", "tokens", "usage"],
      },
    ],
    renderPreview: (props) => (
      <div style={{ width: 420, maxWidth: "100%" }} data-testid="lab-preview-tabs">
        <Card>
          <Tabs
            key={asString(props.defaultValue, "overview")}
            defaultValue={asString(props.defaultValue, "overview")}
          >
            <TabsList aria-label="Example tabs">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="tokens">Tokens</TabsTrigger>
              <TabsTrigger value="usage">Usage</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" style={{ padding: 16 }}>
              <p className="wb-muted">Zero-dependency WAI-ARIA tabs with keyboard navigation.</p>
            </TabsContent>
            <TabsContent value="tokens" style={{ padding: 16 }}>
              <p className="wb-muted">Styled via --m2w-border and --m2w-foreground tokens.</p>
            </TabsContent>
            <TabsContent value="usage" style={{ padding: 16 }}>
              <p className="wb-muted">Supports controlled and uncontrolled state.</p>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    ),
    renderStates: () => (
      <Card>
        <Tabs defaultValue="first">
          <TabsList aria-label="States preview tabs">
            <TabsTrigger value="first">Active tab</TabsTrigger>
            <TabsTrigger value="second">Inactive tab</TabsTrigger>
            <TabsTrigger value="third" disabled>
              Disabled
            </TabsTrigger>
          </TabsList>
          <TabsContent value="first" style={{ padding: 16 }}>
            <p className="wb-muted">Use ArrowLeft, ArrowRight, Home, or End to navigate.</p>
          </TabsContent>
          <TabsContent value="second" style={{ padding: 16 }}>
            <p className="wb-muted">Second tab content.</p>
          </TabsContent>
        </Tabs>
      </Card>
    ),
    generateCode: () => ({
      basic: `<Tabs defaultValue="overview">\n  <TabsList>\n    <TabsTrigger value="overview">Overview</TabsTrigger>\n    <TabsTrigger value="tokens">Tokens</TabsTrigger>\n  </TabsList>\n  <TabsContent value="overview">Overview content</TabsContent>\n  <TabsContent value="tokens">Token content</TabsContent>\n</Tabs>`,
      customized: `<Tabs value={tab} onValueChange={setTab}>...</Tabs>`,
      importPaths: [
        'import { Tabs, TabsList, TabsTrigger, TabsContent } from "minion2web/react";',
        'import { Tabs, TabsList, TabsTrigger, TabsContent } from "minion2web/react/tabs";',
      ],
      propsReference: [
        {
          name: "value / defaultValue",
          type: "string",
          defaultValue: '""',
          description: "Controlled or initial active tab value.",
        },
        {
          name: "onValueChange",
          type: "(value: string) => void",
          defaultValue: "—",
          description: "Fired when the active tab changes.",
        },
      ],
    }),
  },
  {
    name: "Sidebar",
    slug: "sidebar",
    category: "Navigation",
    status: "stable",
    framework: "react",
    description: sidebarContract.description,
    importPath: "minion2web/react/sidebar",
    contract: sidebarContract,
    defaultProps: {
      activeItem: "button",
    },
    controls: [
      {
        kind: "select",
        name: "activeItem",
        label: "Active item",
        options: ["button", "input", "card"],
      },
    ],
    renderPreview: (props) => {
      const active = asString(props.activeItem, "button");
      return (
        <div
          style={{
            width: 220,
            border: "1px solid var(--m2w-border)",
            borderRadius: 8,
            overflow: "hidden",
          }}
          data-testid="lab-preview-sidebar"
        >
          <Sidebar aria-label="Demo sidebar" style={{ borderRight: 0 }}>
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>Components</SidebarGroupLabel>
                <SidebarMenu>
                  <SidebarMenuItem active={active === "button"}>Button</SidebarMenuItem>
                  <SidebarMenuItem active={active === "input"}>Input</SidebarMenuItem>
                  <SidebarMenuItem active={active === "card"}>Card</SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
        </div>
      );
    },
    renderStates: () => (
      <Card style={{ maxWidth: 240, overflow: "hidden" }}>
        <Sidebar aria-label="Sidebar states" style={{ borderRight: 0 }}>
          <SidebarGroup>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem active>Active item</SidebarMenuItem>
              <SidebarMenuItem>Default item</SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </Sidebar>
      </Card>
    ),
    generateCode: () => ({
      basic: `<Sidebar aria-label="Components">\n  <SidebarContent>\n    <SidebarGroup>\n      <SidebarGroupLabel>General</SidebarGroupLabel>\n      <SidebarMenu>\n        <SidebarMenuItem active>Button</SidebarMenuItem>\n        <SidebarMenuItem>Input</SidebarMenuItem>\n      </SidebarMenu>\n    </SidebarGroup>\n  </SidebarContent>\n</Sidebar>`,
      customized: `<Sidebar className="w-64">...</Sidebar>`,
      importPaths: [
        'import { Sidebar, SidebarHeader, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuItem } from "minion2web/react";',
        'import { Sidebar, SidebarMenuItem } from "minion2web/react/sidebar";',
      ],
      propsReference: [
        {
          name: "SidebarMenuItem.active",
          type: "boolean",
          defaultValue: "false",
          description: 'Applies active indicator styling and aria-current="page".',
        },
      ],
    }),
  },
  {
    name: "Table",
    slug: "table",
    category: "Data Display",
    status: "stable",
    framework: "react",
    description: tableContract.description,
    importPath: "minion2web/react/table",
    contract: tableContract,
    defaultProps: {},
    controls: [],
    renderPreview: () => (
      <div style={{ width: 480, maxWidth: "100%" }} data-testid="lab-preview-table">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Component</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Button</TableCell>
              <TableCell>General</TableCell>
              <TableCell>
                <Badge variant="success" size="sm">
                  stable
                </Badge>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Tabs</TableCell>
              <TableCell>Navigation</TableCell>
              <TableCell>
                <Badge variant="success" size="sm">
                  stable
                </Badge>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    ),
    renderStates: () => (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Export</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Card</TableCell>
            <TableCell className="wb-mono">minion2web/react/card</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Switch</TableCell>
            <TableCell className="wb-mono">minion2web/react/switch</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    ),
    generateCode: () => ({
      basic: `<Table>\n  <TableHeader>\n    <TableRow>\n      <TableHead>Component</TableHead>\n      <TableHead>Status</TableHead>\n    </TableRow>\n  </TableHeader>\n  <TableBody>\n    <TableRow>\n      <TableCell>Button</TableCell>\n      <TableCell>stable</TableCell>\n    </TableRow>\n  </TableBody>\n</Table>`,
      customized: `<Table className="text-xs">...</Table>`,
      importPaths: [
        'import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "minion2web/react";',
        'import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "minion2web/react/table";',
      ],
      propsReference: [
        {
          name: "...props",
          type: "TableHTMLAttributes<HTMLTableElement>",
          defaultValue: "—",
          description: "Forwards native HTML table attributes inside a scroll wrapper.",
        },
      ],
    }),
  },
  {
    name: "CodeBlock",
    slug: "code-block",
    category: "Data Display",
    status: "stable",
    framework: "react",
    description: codeBlockContract.description,
    importPath: "minion2web/react/code-block",
    contract: codeBlockContract,
    defaultProps: {
      title: "Imports",
      code: 'import { Button } from "minion2web/react/button";',
    },
    controls: [
      { kind: "text", name: "title", label: "Header title" },
      { kind: "text", name: "code", label: "Code content" },
    ],
    renderPreview: (props) => (
      <div style={{ width: 460, maxWidth: "100%" }} data-testid="lab-preview-code-block">
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>{asString(props.title, "Imports")}</CodeBlockTitle>
          </CodeBlockHeader>
          <CodeBlockContent>
            {asString(props.code, 'import { Button } from "minion2web/react/button";')}
          </CodeBlockContent>
        </CodeBlock>
      </div>
    ),
    renderStates: () => (
      <div className="wb-stack">
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>With header</CodeBlockTitle>
          </CodeBlockHeader>
          <CodeBlockContent>{'import { Card } from "minion2web/react/card";'}</CodeBlockContent>
        </CodeBlock>
        <CodeBlock>
          <CodeBlockContent>bun run dev</CodeBlockContent>
        </CodeBlock>
      </div>
    ),
    generateCode: (props) => ({
      basic: `<CodeBlock>\n  <CodeBlockHeader>\n    <CodeBlockTitle>${asString(props.title, "Imports")}</CodeBlockTitle>\n  </CodeBlockHeader>\n  <CodeBlockContent>${asString(props.code, 'import { Button } from "minion2web/react/button";')}</CodeBlockContent>\n</CodeBlock>`,
      customized: `<CodeBlock>\n  <CodeBlockContent>bun run test</CodeBlockContent>\n</CodeBlock>`,
      importPaths: [
        'import { CodeBlock, CodeBlockHeader, CodeBlockTitle, CodeBlockContent } from "minion2web/react";',
        'import { CodeBlock, CodeBlockContent } from "minion2web/react/code-block";',
      ],
      propsReference: [
        {
          name: "...props",
          type: "HTMLAttributes<HTMLDivElement>",
          defaultValue: "—",
          description: "Forwards native HTML attributes to the code panel wrapper.",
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
