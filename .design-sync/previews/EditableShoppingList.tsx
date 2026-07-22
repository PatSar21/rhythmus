import { EditableShoppingList } from "rhythmus-app";

export function WithAutoAndCustomItems() {
  return (
    <EditableShoppingList
      autoItems={["Haferflocken", "Spinat", "Linsen", "Ingwer"]}
      customItems={[
        { id: "1", text: "Magnesium-Kapseln" },
        { id: "2", text: "Dunkle Schokolade" },
      ]}
      onAddCustomItem={() => {}}
      onDeleteCustomItem={() => {}}
      lang="de"
    />
  );
}

export function Empty() {
  return (
    <EditableShoppingList
      autoItems={[]}
      customItems={[]}
      onAddCustomItem={() => {}}
      onDeleteCustomItem={() => {}}
      lang="de"
    />
  );
}
