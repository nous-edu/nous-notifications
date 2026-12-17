/**
 * Regla de dependencias de la arquitectura hexagonal (ver nous-docs/03-arquitectura-hexagonal.md).
 * Se corre en el CI con `npm run lint`.
 */
module.exports = {
  forbidden: [
    {
      name: "dominio-sin-dependencias",
      comment:
        "El dominio no conoce la aplicación, los adaptadores ni librerías externas.",
      severity: "error",
      from: { path: "^src/domain" },
      to: { pathNot: ["^src/domain"], dependencyTypesNot: ["core"] },
    },
    {
      name: "aplicacion-sin-adaptadores",
      comment:
        "La aplicación solo depende del dominio y de sus propios puertos.",
      severity: "error",
      from: { path: "^src/application" },
      to: {
        path: ["^src/adapters", "^src/container", "^src/index", "^src/config"],
      },
    },
    {
      name: "aplicacion-sin-librerias-de-infraestructura",
      comment:
        "Express, Azure, Resend y similares solo se usan en los adaptadores.",
      severity: "error",
      from: { path: "^src/(domain|application)" },
      to: {
        dependencyTypes: [
          "npm",
          "npm-dev",
          "npm-optional",
          "npm-peer",
          "npm-bundled",
        ],
      },
    },
    {
      name: "adaptadores-no-se-conocen-entre-si",
      comment:
        "Un adaptador de entrada no importa uno de salida (los une container.ts).",
      severity: "error",
      from: { path: "^src/adapters/in" },
      to: { path: "^src/adapters/out" },
    },
    {
      name: "sin-ciclos",
      severity: "error",
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default"],
    },
  },
};
