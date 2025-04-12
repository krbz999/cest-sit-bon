export default (_, actor) => {
  const data = foundry.utils.getProperty(actor._source.flags ?? {}, cestsitbon.id) ?? {};
  foundry.utils.setProperty(actor.flags, cestsitbon.id, new cestsitbon.data.FlagModel(data, { parent: actor }));
};
