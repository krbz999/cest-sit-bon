import * as applications from "./code/applications/_module.mjs";
import * as canvas from "./code/canvas/_module.mjs";
import * as config from "./code/config.mjs";
import * as data from "./code/data/_module.mjs";
import * as documents from "./code/documents/_module.mjs";
import * as helpers from "./code/helpers/_module.mjs";
import * as utils from "./code/utils/_module.mjs";

globalThis.cestsitbon = {
  applications,
  canvas,
  config,
  data,
  documents,
  helpers,
  utils,
  id: "cest-sit-bon",
};

/* -------------------------------------------------- */

Hooks.once("init", () => {});

/* -------------------------------------------------- */

Hooks.once("i18nInit", () => {
  foundry.helpers.Localization.localizeDataModel(data.DamageBonus);
});

/* -------------------------------------------------- */

Hooks.once("setup", () => {});

/* -------------------------------------------------- */

Hooks.once("ready", () => {});

/* -------------------------------------------------- */

Hooks.on("dnd5e.prepareLeveledSlots", helpers.hooks.prepareCollection);
Hooks.on("dnd5e.preRollDamage", helpers.hooks.rollDamage);
