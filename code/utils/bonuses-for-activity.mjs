/**
 * Retrieve all bonuses that apply to the roll for an activity.
 * @param {Activity} activity   The activity.
 * @param {string} type         The roll type.
 * @returns {BaseBonus[]}       The bonuses that apply.
 */
export default function bonusesForActivity(activity, type) {
  const item = activity?.item;
  const actor = item?.actor;
  if (!actor) return [];

  const appliesToItem = bonus => Object.entries(bonus.items).some(([itemId, { activityIds }]) => {
    if (itemId !== item.id) return false;
    if (!activityIds.size) return true;
    return activityIds.has(activity.id);
  });

  const bonuses = actor.flags[cestsitbon.id].bonuses.getByType(type).filter(bonus => {
    return foundry.utils.isEmpty(bonus.items) || appliesToItem(bonus);
  });

  return bonuses;
}
