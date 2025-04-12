export default class Collection extends foundry.utils.Collection {
  /** @inheritdoc */
  set(key, value) {
    const result = super.set(key, value);
    this.#storeType(key, value);
    return result;
  }

  /* -------------------------------------------------- */

  /** @inheritdoc */
  delete(key) {
    const stored = this.get(key);
    const result = super.delete(key);
    if (stored) this.#removeStoredType(key, stored);
    return result;
  }

  /* -------------------------------------------------- */

  /**
   * Get all models of a given type.
   * @param {string} type     The type.
   * @returns {BaseBonus[]}   The data models of that type.
   */
  getByType(type) {
    return Array.from(this.#types[type] ?? []);
  }

  /* -------------------------------------------------- */

  /**
   * Store a model in the internal record.
   * @param {string} key        The model's id.
   * @param {BaseBonus} value   The model to store.
   */
  #storeType(key, value) {
    const type = value.type;
    if (!this.#types[type]) this.#types[type] = [];
    this.#types[type].push(value);
  }

  /* -------------------------------------------------- */

  /**
   * Remove a stored model from the internal record.
   * @param {string} key        The model's id.
   * @param {BaseBonus} value   The model to remove.
   */
  #removeStoredType(key, value) {
    this.#types[value.type]?.findSplice(k => k.id === key);
  }

  /* -------------------------------------------------- */

  /**
   * Stored models by type.
   * @type {Record<string, BaseBonus[]>}
   */
  #types = {};
}
