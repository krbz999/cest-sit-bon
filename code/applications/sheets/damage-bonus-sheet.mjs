const {
  HandlebarsApplicationMixin, Application,
} = foundry.applications.api;

export default class DamageBonusSheet extends HandlebarsApplicationMixin(Application) {
  static DEFAULT_OPTIONS = {
    id: "{id}",
    document: null,
    bonusId: null,
    tag: "form",
    position: {
      width: 600,
      height: "auto",
    },
    window: {
      icon: "fa-solid fa-explosion",
      contentClasses: ["standard-form"],
    },
    form: {
      submitOnChange: true,
      closeOnSubmit: false,
      handler: DamageBonusSheet.#onSubmit,
    },
    actions: {
      deleteItem: DamageBonusSheet.#deleteItem,
    },
  };

  /* -------------------------------------------------- */

  /** @inheritdoc */
  static PARTS = {
    identity: {
      template: "modules/cest-sit-bon/templates/sheets/damage-bonus-sheet/identity.hbs",
    },
    damage: {
      template: "modules/cest-sit-bon/templates/sheets/damage-bonus-sheet/damage.hbs",
    },
  };

  /* -------------------------------------------------- */

  /**
   * The parent actor.
   * @type {Actor5e}
   */
  get actor() {
    return this.options.document;
  }

  /* -------------------------------------------------- */

  /**
   * The bonus.
   * @type {DamageBonus|null}
   */
  get bonus() {
    return this.actor.flags[cestsitbon.id].bonuses.get(this.options.bonusId) ?? null;
  }

  /* -------------------------------------------------- */

  /** @inheritdoc */
  get title() {
    return game.i18n.format("CESTSITBON.DAMAGE.SHEET.title", { name: this.bonus?.name });
  }

  /* -------------------------------------------------- */

  _initializeApplicationOptions(options) {
    const result = super._initializeApplicationOptions(options);
    result.uniqueId = `${options.document.uuid.replaceAll(".", "-")}-Bonus-${options.bonusId}`;
    return result;
  }

  /* -------------------------------------------------- */

  /** @inheritdoc */
  async _onFirstRender(context, options) {
    await super._onFirstRender(context, options);
    this.actor.apps[this.id] = this;
  }

  /* -------------------------------------------------- */

  /** @inheritdoc */
  async _onRender(context, options) {
    await super._onRender(context, options);
    new foundry.applications.ux.DragDrop({
      dropSelector: null,
      callbacks: {
        drop: (event) => {
          const data = foundry.applications.ux.TextEditor.getDragEventData(event);
          if (!["Item", "Activity"].includes(data.type)) return;
          const id = data.uuid.split(".").at(-1);
          if (data.type === "Item") {
            if (id in this.bonus.items) return;
            this.bonus.update({ [`items.${id}`]: {} });
          } else {
            const activity = fromUuidSync(data.uuid);
            const itemId = activity.item.id;
            let update;
            if (itemId in this.bonus.items) {
              update = { [`items.${itemId}.activityIds`]: [...this.bonus.items[itemId].activityIds, id] };
            } else {
              update = { [`items.${itemId}.activityIds`]: [id] };
            }
            this.bonus.update(update);
          }
        },
      },
    }).bind(this.element);
  }

  /* -------------------------------------------------- */

  /** @inheritdoc */
  _onClose(options) {
    super._onClose(options);
    delete this.actor.apps[this.id];
  }

  /* -------------------------------------------------- */

  async _prepareContext(options) {
    const bonus = this.bonus;
    const prepare = path => {
      return {
        field: bonus.schema.getField(path),
        value: foundry.utils.getProperty(bonus, path),
      };
    };

    const context = {
      name: prepare("name"),
      items: this.#prepareItems(bonus),
      custom: {
        enabled: prepare("damage.custom.enabled"),
      },
      types: prepare("damage.types"),
    };

    context.name.placeholder = game.i18n.localize("CESTSITBON.DAMAGE.defaultName");

    if (context.custom.enabled.value) {
      context.custom.formula = prepare("damage.custom.formula");
    } else {
      context.number = prepare("damage.number");
      context.denomination = prepare("damage.denomination");
      context.denomination.options = CONFIG.DND5E.dieSteps.map(n => ({ n: `d${n}` }));
      context.bonus = prepare("damage.bonus");
    }

    context.types.options = Object.entries(CONFIG.DND5E.damageTypes).map(([k, v]) => {
      return { value: k, label: v.label };
    });

    return context;
  }

  /* -------------------------------------------------- */

  /**
   * Prepare data for item entries.
   * @param {DamageBonus} bonus   The current bonus.
   * @returns {object[]}
   */
  #prepareItems(bonus) {
    const entries = [];
    for (const [itemId, { activityIds } ] of Object.entries(bonus.items)) {
      const label = bonus.actor.items.get(itemId)?.name ?? game.i18n.localize("CESTSITBON.DAMAGE.SHEET.unknownItem");
      const field = bonus.schema.getField("items.element.activityIds");
      entries.push({
        itemId, activityIds, label, field,
        name: `bonuses.items.${itemId}.activityIds`,
        options: this.actor.items.get(itemId)?.system.activities?.filter(a => {
          return a.type === "damage";
        }).map(a => ({ value: a.id, label: a.name })) ?? [],
      });
    }
    return entries;
  }

  /* -------------------------------------------------- */

  /**
   * Handle form submission.
   * @this {DamageBonusSheet}
   * @param {SubmitEvent} event           The submit event.
   * @param {HTMLFormElement} form        The form element.
   * @param {FormDataExtended} formData   The form data.
   */
  static async #onSubmit(event, form, formData) {
    const bonus = this.bonus;
    if (!bonus) return;
    bonus.update(foundry.utils.expandObject(formData.object).bonuses);
  }

  /* -------------------------------------------------- */

  /**
   * Delete an item entry.
   * @this {DamageBonusSheet}
   * @param {PointerEvent} event    The initiating click event.
   * @param {HTMLButtonElement} target    The button that defined the [data-action].
   */
  static #deleteItem(event, target) {
    target.disabled = true;
    const id = target.closest("[data-item-id]").dataset.itemId;
    this.bonus?.update({ [`items.-=${id}`]: null });
  }
}
