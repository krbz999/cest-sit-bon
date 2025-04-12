export default class FlagModel extends foundry.abstract.DataModel {
  /** @inheritdoc */
  static defineSchema() {
    return {
      bonuses: new cestsitbon.data.fields.CollectionField(),
    };
  }

  /* -------------------------------------------------- */

  /**
   * Create a new instance of a bonus on this actor.
   * @param {object} data           Initial data.
   * @returns {Promise<Actor5e>}    A promise that resolves to the updated actor.
   */
  async create(data) {
    data = { ...data, _id: foundry.utils.randomID() };

    if (!data.type) {
      throw new Error("The data provided does not contain a type!");
    }

    return this.parent.setFlag(cestsitbon.id, `bonuses.${data._id}`, data);
  }

  /* -------------------------------------------------- */

  /**
   * Prompt the user to select a type for the new bonus model.
   * @returns {Promise<Actor5e>}    A promise that resolves to the updated actor.
   */
  async createDialog() {
    // TODO
    return this.create({ type: "damage" });
  }
}
