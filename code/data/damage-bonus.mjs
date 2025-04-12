import BaseBonus from "./base-bonus.mjs";

const { EmbeddedDataField } = foundry.data.fields;

export default class DamageBonus extends BaseBonus {
  /** @inheritdoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      damage: new EmbeddedDataField(dnd5e.dataModels.shared.DamageData),
    });
  }

  /* -------------------------------------------------- */

  /** @inheritdoc */
  static get metadata() {
    return {
      type: "damage",
    };
  }

  /* -------------------------------------------------- */

  /** @inheritdoc */
  static LOCALIZATION_PREFIXES = super.LOCALIZATION_PREFIXES.concat([
    "CESTSITBON.DAMAGE",
  ]);

  /* -------------------------------------------------- */

  /**
   * The default damage formula.
   * @type {string}
   */
  get formula() {
    return this.damage.formula;
  }

  /* -------------------------------------------------- */

  /**
   * Scale the damage by a number of steps using its configured scaling configuration.
   * @param {number|Scaling} increase   Number of steps above base damage to scaling.
   * @returns {string}
   */
  scaledFormula(increase) {
    return this.damage.scaledFormula(increase);
  }

  /* -------------------------------------------------- */

  /**
   * Step the die denomination up or down by a number of steps, sticking to proper die sizes. Will return `null` if
   * stepping reduced the denomination below minimum die size.
   * @param {number} [steps=1]    Number of steps to increase or decrease the denomination.
   * @returns {number|null}
   */
  steppedDenomination(steps = 1) {
    return this.damage.steppedDenomination(steps);
  }
}
