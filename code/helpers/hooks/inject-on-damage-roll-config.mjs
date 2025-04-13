export default (dialog, element) => {
  const activity = dialog.config.subject;
  if (!activity || element.querySelector("FIELDSET[data-cestsitbon]")) return;

  const fieldset = document.createElement("FIELDSET");
  fieldset.setAttribute("data-cestsitbon", "");
  fieldset.insertAdjacentHTML("beforeend", "<legend>C'est Sit Bon</legend>");

  for (const item of activity.item.actor.items) {
    const damages = item.system.activities?.getByType("damage") ?? [];
    for (const damage of damages) {
      fieldset.insertAdjacentHTML("beforeend", `
        <div class="form-group" data-activity-uuid="${damage.uuid}">
          <label>${damage.name}</label>
          <div class="form-fields">
            <button type="button" data-action="useActivity" class="icon fa-solid fa-explosion"></button>
          </div>
        </div>`,
      );
    }
  }

  if (fieldset.children.length > 1) {
    fieldset.querySelectorAll("[data-action=useActivity]").forEach(button =>
      button.addEventListener("click", onClickButton.bind(dialog)),
    );
    element.querySelector("fieldset:last-of-type").insertAdjacentElement("beforebegin", fieldset);
  }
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
  if (!use?.message) return button.disabled = false;
  const { scaling, activity: { id: actId } = {} } = use.message.flags.dnd5e;
  const config = activity.item.clone({ "flags.dnd5e.scaling": scaling }, { keepId: true })
    .system.activities.get(actId)
    .getDamageConfig();

  this.config.rolls.push(...config.rolls);
  this.rebuild();
}
