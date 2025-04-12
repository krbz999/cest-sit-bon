const {
  DocumentIdField, SchemaField, SetField, StringField, TypedObjectField,
} = foundry.data.fields;

export default class BaseBonus extends foundry.abstract.DataModel {
  /** @inheritdoc */
  static defineSchema() {
    return {
      _id: new DocumentIdField(),
      name: new StringField({ required: true }),
      type: new StringField({
        required: true,
        readonly: true,
        blank: false,
        initial: () => this.metadata.type,
        validate: value => value === this.metadata.type,
      }),
      items: new TypedObjectField(new SchemaField({
        activityIds: new SetField(new DocumentIdField({ readonly: false })),
      }), {
        validateKeys: key => foundry.data.validators.isValidId(key),
      }),
    };
  }

  /* -------------------------------------------------- */

  /**
   * Bonus metadata.
   * @type {object}
   */
  static get metadata() {
    return {
      type: null,
    };
  }

  /* -------------------------------------------------- */

  /**
   * The bonus types.
   * @type {Record<string, typeof BaseBonus>}
   */
  static get TYPES() {
    return this.#TYPES ??= {
      [cestsitbon.data.DamageBonus.metadata.type]: cestsitbon.data.DamageBonus,
    };
  }
  static #TYPES;

  /* -------------------------------------------------- */

  /** @inheritdoc */
  static LOCALIZATION_PREFIXES = ["CESTSITBON"];

  /* -------------------------------------------------- */

  /**
   * The actor this applies to.
   * @type {Actor5e|null}
   */
  get actor() {
    return this.parent.parent;
  }

  /* -------------------------------------------------- */

  /**
   * The id of this bonus.
   * @type {string}
   */
  get id() {
    return this._id;
  }

  /* -------------------------------------------------- */

  /**
   * The sheet of this bonus model.
   * @type {BonusSheet}
   */
  get sheet() {
    const id = [this.actor.uuid, "Bonus", this.id].join(".").replaceAll(".", "-");
    if (!this.#sheets.get(id)) {
      // TODO: Render sheet per type.
      this.#sheets.set(id, new cestsitbon.applications.sheets.DamageBonusSheet({
        bonusId: this.id,
        document: this.actor,
      }));
    }
    return this.#sheets.get(id);
  }

  /* -------------------------------------------------- */

  /**
   * Record of created bonus sheets.
   * @type {Map<string, BonusSheet>}
   */
  #sheets = new Map();

  /* -------------------------------------------------- */

  /**
   * Update this bonus.
   * @param {object} [changes={}]   The changes to perform.
   * @returns {Promise<Actor5e>}    A promise that resolves to the updated actor.
   */
  async update(changes = {}) {
    // Test the update first since we have no other way of preventing invalid data.
    this.updateSource(changes, { dryRun: true });
    return this.actor.setFlag(cestsitbon.id, `bonuses.${this.id}`, changes);
  }

  /* -------------------------------------------------- */

  /**
   * Delete this bonus.
   * @returns {Promise<Actor5e>}    A promise that resolves to the updated actor.
   */
  async delete() {
    return this.actor.unsetFlag(cestsitbon.id, `bonuses.-=${this.id}`);
  }
}
