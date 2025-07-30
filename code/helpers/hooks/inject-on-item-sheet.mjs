export default (sheet, element) => {
  if (!sheet.document.system.schema.has("activities")) return;

  const tab = element.querySelector(".activities.tab");
  const field = foundry.applications.fields.createMultiSelectInput({
    name: `flags.${cestsitbon.id}.activities`,
    value: sheet.document.getFlag(cestsitbon.id, "activities") ?? [],
    options: sheet.document.system.activities
      .getByType("damage")
      .map(activity => ({ value: activity.id, label: activity.name })),
  });

  const fg = foundry.applications.fields.createFormGroup({
    label: game.i18n.localize("CESTSITBON.SituationalBonuses"),
    hint: game.i18n.localize("CESTSITBON.SituationalBonusHint"),
    input: field,
  });

  const section = document.createElement("SECTION");
  section.classList.add(cestsitbon.id);
  section.insertAdjacentElement("afterbegin", fg);

  tab.insertAdjacentElement("afterbegin", section);
};
