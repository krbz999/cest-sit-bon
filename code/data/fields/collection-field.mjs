const {
  TypedObjectField, TypedSchemaField,
} = foundry.data.fields;

export default class CollectionField extends TypedObjectField {
  constructor(element, options, context) {
    element = new TypedSchemaField(cestsitbon.data.BaseBonus.TYPES);
    super(element, options, context);
  }

  /* -------------------------------------------------- */

  /** @inheritdoc */
  initialize(value, model, options = {}) {
    value = super.initialize(value, model, options);
    const collection = new cestsitbon.utils.Collection();
    for (const [id, element] of Object.entries(value)) collection.set(id, element);
    return collection;
  }
}
