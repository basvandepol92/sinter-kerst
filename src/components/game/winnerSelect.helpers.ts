export const spriteIsImage = (value: string) =>
  value?.startsWith('/') || value?.includes('.') || value?.startsWith('data:');

export const toggleSelection = (current: string[], id: string) => {
  const exists = current.includes(id);
  return exists ? current.filter((value) => value !== id) : [...current, id];
};
