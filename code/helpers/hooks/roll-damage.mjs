export default (config, dialog, message) => {
  const bonuses = cestsitbon.utils.bonusesForActivity(config.subject, "damage");
  const rollData = config.rolls[0].data ?? {};
  const options = config.rolls[0].options ?? {};
  for (const bonus of bonuses) {
    config.rolls.push({
      options: {
        ...options,
        type: bonus.damage.types.size ? bonus.damage.types.first() : options.type,
        types: bonus.damage.types.size ? Array.from(bonus.damage.types) : options.types,
      },
      data: rollData,
      parts: [bonus.formula],
    });
  }
};
