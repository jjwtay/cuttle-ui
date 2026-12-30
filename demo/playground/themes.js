/** The themes in the dropdown. Add a new one here. */
export const THEMES = [
  {
    name: "material-2",
    label: "Material 2",
    module: "cuttle-ui/themes/material-2.js",
    export: "material2",
  },
  {
    name: "material-3",
    label: "Material 3",
    module: "cuttle-ui/themes/material-3.js",
    export: "material3",
  },
  {
    name: "bootstrap",
    label: "Bootstrap",
    module: "cuttle-ui/themes/bootstrap.js",
    export: "bootstrap",
  },
  {
    name: "shadcn",
    label: "Tailwind (shadcn/ui)",
    module: "cuttle-ui/themes/shadcn.js",
    export: "shadcn",
  },
  { name: "fluent", label: "Fluent", module: "cuttle-ui/themes/fluent.js", export: "fluent" },
  { name: "ios", label: "iOS (trial)", module: "cuttle-ui/themes/ios.js", export: "ios" },
  { name: "three-d", label: "3D (custom)", module: "./three-d.js", export: "threeD" },
];
