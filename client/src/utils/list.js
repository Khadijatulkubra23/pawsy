export const upsert = (list, item) =>
  list.some((x) => x._id === item._id) ? list.map((x) => (x._id === item._id ? item : x)) : [item, ...list]