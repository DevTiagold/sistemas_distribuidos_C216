export const MAX_NAME_LENGTH = 100;

export function validateItem({ name, description = "" }) {
  const item = { name: name.trim(), description: description.trim() };

  if (!item.name) {
    return { item: null, error: "Informe o nome do item." };
  }

  if (item.name.length > MAX_NAME_LENGTH) {
    return { item: null, error: "O nome deve ter até 100 caracteres." };
  }

  return { item, error: "" };
}
