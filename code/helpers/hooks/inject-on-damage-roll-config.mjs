export default async (dialog, element) => {
  const activity = dialog.config.subject;
  if (!activity) return;

  const context = { damages: [] };
  for (const item of activity.item.actor.items) {
    const damages = item.system.activities?.getByType("damage") ?? [];
    const assigned = item.getFlag(cestsitbon.id, "activities") ?? [];
    if (!damages.length || !assigned.length) continue;
    for (const damage of damages) {
      if (assigned.includes(damage.id)) {
        context.damages.push({
          uuid: damage.uuid,
          name: damage.name,
          itemUuid: item.uuid,
        });
      }
    }
  }
  if (!context.damages.length) return;
  const htmlString = await foundry.applications.handlebars.renderTemplate(
    "modules/cest-sit-bon/templates/optional-bonuses.hbs",
    context,
  );
  const html = foundry.utils.parseHTML(htmlString);
  if (element.querySelector("FIELDSET[data-cestsitbon]")) return;
  html.querySelectorAll("[data-action=useActivity]").forEach(button =>
    button.addEventListener("click", onClickButton.bind(dialog)),
  );
  element.querySelector("fieldset:last-of-type").insertAdjacentElement("beforebegin", html);
};

/* -------------------------------------------------- */

/**
 * @this {DamageRollConfigurationDialog}
 * @param {PointerEvent} event
 */
async function onClickButton(event) {
  const button = event.currentTarget;
  button.disabled = true;
  const uuid = button.closest("[data-activity-uuid]").dataset.activityUuid;
  const activity = await fromUuid(uuid);

  const use = await activity.use({ legacy: false, subsequentActions: false });

  if (!use?.message) {
    button.disabled = false;
    return;
  }

  const config = activity
    .item.clone({ "flags.dnd5e.scaling": use.message.getFlag("dnd5e", "scaling") }, { keepId: true })
    .system.activities.get(use.message.getFlag("dnd5e", "activity.id"))
    .getDamageConfig();

  this.config.rolls.push(...config.rolls);
  this.rebuild();
}
