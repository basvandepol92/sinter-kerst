export const spriteIsImage = (value: string) =>
  value.startsWith('/') || value.includes('.') || value.startsWith('data:');
