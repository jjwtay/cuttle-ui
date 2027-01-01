/**
 * The themes in the dropdown. Add a new one here. `load` has the name of the module again, because a
 * bundler only finds it in an `import()`.
 */
export const THEMES = [
  {
    name: "material-2",
    label: "Material 2",
    module: "cuttle-ui/themes/material-2.js",
    export: "material2",
    load: () => import("cuttle-ui/themes/material-2.js"),
  },
  {
    name: "material-3",
    label: "Material 3",
    module: "cuttle-ui/themes/material-3.js",
    export: "material3",
    load: () => import("cuttle-ui/themes/material-3.js"),
  },
  {
    name: "bootstrap",
    label: "Bootstrap",
    module: "cuttle-ui/themes/bootstrap.js",
    export: "bootstrap",
    load: () => import("cuttle-ui/themes/bootstrap.js"),
  },
  {
    name: "shadcn",
    label: "Tailwind (shadcn/ui)",
    module: "cuttle-ui/themes/shadcn.js",
    export: "shadcn",
    load: () => import("cuttle-ui/themes/shadcn.js"),
  },
  {
    name: "fluent",
    label: "Fluent",
    module: "cuttle-ui/themes/fluent.js",
    export: "fluent",
    load: () => import("cuttle-ui/themes/fluent.js"),
  },
  {
    name: "ios",
    label: "iOS",
    module: "cuttle-ui/themes/ios.js",
    export: "ios",
    load: () => import("cuttle-ui/themes/ios.js"),
  },
  {
    name: "three-d",
    label: "3D (custom)",
    module: "./three-d.js",
    export: "threeD",
    load: () => import("./three-d.js"),
  },
];
