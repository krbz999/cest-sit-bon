import * as helpers from "./code/helpers/_module.mjs";

globalThis.cestsitbon = {
  helpers,
  id: "cest-sit-bon",
};

/* -------------------------------------------------- */

Hooks.once("init", () => {});

/* -------------------------------------------------- */

Hooks.once("i18nInit", () => {});

/* -------------------------------------------------- */

Hooks.once("setup", () => {});

/* -------------------------------------------------- */

Hooks.once("ready", () => {});

/* -------------------------------------------------- */

Hooks.on("renderDamageRollConfigurationDialog", helpers.hooks.injectOnDamageRollConfig);

/* -------------------------------------------------- */

Hooks.on("renderItemSheet5e", helpers.hooks.injectOnItemSheet);
