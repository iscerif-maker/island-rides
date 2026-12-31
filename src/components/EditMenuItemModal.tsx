import React, { useState } from "react";
import { X, Camera, Plus, Trash2, Check, AlertCircle } from "lucide-react";
import { MenuItem, MenuItemOptionGroup, MenuItemChoice } from "../types";
import { ImagePickerModal } from "./ImagePickerModal";

interface EditMenuItemModalProps {
  item?: MenuItem | null; // null means adding a new dish
  categories: { id: string; name: string }[];
  defaultCategoryId?: string;
  onSave: (itemData: Omit<MenuItem, "id" | "restaurantId">, categoryId: string) => void;
  onDelete?: () => void;
  onClose: () => void;
}

export const EditMenuItemModal: React.FC<EditMenuItemModalProps> = ({
  item,
  categories,
  defaultCategoryId,
  onSave,
  onDelete,
  onClose
}) => {
  const isEditing = !!item;

  const [name, setName] = useState(item?.name || "");
  const [description, setDescription] = useState(item?.description || "");
  const [price, setPrice] = useState(item ? item.price.toString() : "6.50");
  const [categoryId, setCategoryId] = useState(
    item ? defaultCategoryId || categories[0]?.id : defaultCategoryId || categories[0]?.id
  );
  const [image, setImage] = useState(
    item?.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80"
  );
  const [isAvailable, setIsAvailable] = useState(item ? item.isAvailable : true);
  const [isPopular, setIsPopular] = useState(item ? !!item.isPopular : false);
  const [options, setOptions] = useState<MenuItemOptionGroup[]>(item?.options ? JSON.parse(JSON.stringify(item.options)) : []);

  const [showImagePicker, setShowImagePicker] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modifiers management
  const handleAddOptionGroup = () => {
    const newGroup: MenuItemOptionGroup = {
      id: "opt-" + Date.now().toString(36),
      title: "Choice of Option",
      required: false,
      choices: [
        { id: "c1", name: "Standard", extraPrice: 0 },
        { id: "c2", name: "Large / Extra", extraPrice: 1.5 }
      ]
    };
    setOptions([...options, newGroup]);
  };

  const handleUpdateGroupTitle = (groupId: string, title: string) => {
    setOptions(options.map((g) => (g.id === groupId ? { ...g, title } : g)));
  };

  const handleToggleGroupRequired = (groupId: string) => {
    setOptions(options.map((g) => (g.id === groupId ? { ...g, required: !g.required } : g)));
  };

  const handleRemoveGroup = (groupId: string) => {
    setOptions(options.filter((g) => g.id !== groupId));
  };

  const handleAddChoice = (groupId: string) => {
    setOptions(
      options.map((g) => {
        if (g.id === groupId) {
          return {
            ...g,
            choices: [
              ...g.choices,
              { id: "c-" + Date.now().toString(36), name: "New Option", extraPrice: 0 }
            ]
          };
        }
        return g;
      })
    );
  };

  const handleUpdateChoice = (groupId: string, choiceId: string, name: string, extraPrice: number) => {
    setOptions(
      options.map((g) => {
        if (g.id === groupId) {
          return {
            ...g,
            choices: g.choices.map((c) => (c.id === choiceId ? { ...c, name, extraPrice } : c))
          };
        }
        return g;
      })
    );
  };

  const handleRemoveChoice = (groupId: string, choiceId: string) => {
    setOptions(
      options.map((g) => {
        if (g.id === groupId) {
          return {
            ...g,
            choices: g.choices.filter((c) => c.id !== choiceId)
          };
        }
        return g;
      })
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Please enter a dish name");
    const numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice < 0) return setError("Please enter a valid price");
    if (!categoryId) return setError("Please select a category");

    onSave(
      {
        name: name.trim(),
        description: description.trim(),
        price: numPrice,
        image,
        isAvailable,
        isPopular,
        options: options.length > 0 ? options : undefined
      },
      categoryId
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div
        className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl my-auto flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 bg-[#D70F64] text-white flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-white/80 block">
              Menu Management
            </span>
            <h3 className="font-extrabold text-base leading-tight">
              {isEditing ? "Edit Menu Dish" : "Add New Dish"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 flex-1 text-neutral-800 text-xs">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs font-bold text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Dish Photo Banner with change button */}
          <div className="relative h-44 rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200 group">
            <img src={image} alt={name || "Dish photo"} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => setShowImagePicker(true)}
              className="absolute bottom-3 right-3 bg-black/70 hover:bg-black text-white px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shadow-md backdrop-blur-xs transition-colors"
            >
              <Camera className="w-3.5 h-3.5 text-[#D70F64]" />
              <span>Change Photo</span>
            </button>
          </div>

          {/* Basic Fields */}
          <div className="space-y-3">
            <div>
              <label className="font-bold text-neutral-700 block mb-1">Dish Name</label>
              <input
                type="text"
                placeholder="e.g. Kampot Black Pepper Crab"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-bold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-[#D70F64]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-neutral-700 block mb-1">Price (\$ USD)</label>
                <input
                  type="number"
                  step="0.25"
                  min="0"
                  placeholder="6.50"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-extrabold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-[#D70F64]"
                />
              </div>

              <div>
                <label className="font-bold text-neutral-700 block mb-1">Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-bold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-[#D70F64]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="font-bold text-neutral-700 block mb-1">Description</label>
              <textarea
                rows={2}
                placeholder="Ingredients, preparation method, sides included..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs font-medium text-neutral-800 focus:outline-hidden focus:ring-2 focus:ring-[#D70F64]"
              />
            </div>

            {/* Quick Status Toggles */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-neutral-200 bg-neutral-50 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                  className="rounded text-[#D70F64] focus:ring-[#D70F64] w-4 h-4"
                />
                <div>
                  <span className="font-extrabold text-neutral-900 block">Available in Stock</span>
                  <span className="text-[10px] text-neutral-500">Uncheck if sold out today</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-neutral-200 bg-neutral-50 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isPopular}
                  onChange={(e) => setIsPopular(e.target.checked)}
                  className="rounded text-[#D70F64] focus:ring-[#D70F64] w-4 h-4"
                />
                <div>
                  <span className="font-extrabold text-neutral-900 block">Popular Badge</span>
                  <span className="text-[10px] text-neutral-500">Highlight with badge</span>
                </div>
              </label>
            </div>
          </div>

          {/* Modifiers & Options Section */}
          <div className="pt-3 border-t border-neutral-100 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-neutral-900">Custom Options / Modifiers</h4>
                <p className="text-[10px] text-neutral-500">e.g. Spice level, choice of protein, sides</p>
              </div>
              <button
                type="button"
                onClick={handleAddOptionGroup}
                className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 px-2.5 py-1.5 rounded-lg font-bold text-[11px] flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3 h-3 text-[#D70F64]" />
                <span>Add Group</span>
              </button>
            </div>

            {options.map((group) => (
              <div key={group.id} className="p-3.5 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={group.title}
                    onChange={(e) => handleUpdateGroupTitle(group.id, e.target.value)}
                    placeholder="Group Title (e.g. Spice Level)"
                    className="flex-1 bg-white border border-neutral-200 rounded-lg px-2.5 py-1 font-bold text-xs"
                  />
                  <label className="flex items-center gap-1 text-[11px] font-bold text-neutral-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={group.required}
                      onChange={() => handleToggleGroupRequired(group.id)}
                      className="rounded text-[#D70F64]"
                    />
                    <span>Required</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => handleRemoveGroup(group.id)}
                    className="text-neutral-400 hover:text-red-600 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Choices */}
                <div className="space-y-1.5 pl-2 border-l-2 border-neutral-200">
                  {group.choices.map((choice) => (
                    <div key={choice.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={choice.name}
                        onChange={(e) =>
                          handleUpdateChoice(group.id, choice.id, e.target.value, choice.extraPrice)
                        }
                        placeholder="Choice Name (e.g. Mild)"
                        className="flex-1 bg-white border border-neutral-200 rounded-lg px-2 py-1 text-xs"
                      />
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="text-neutral-400 font-bold">+\$</span>
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          value={choice.extraPrice}
                          onChange={(e) =>
                            handleUpdateChoice(
                              group.id,
                              choice.id,
                              choice.name,
                              parseFloat(e.target.value) || 0
                            )
                          }
                          className="w-14 bg-white border border-neutral-200 rounded-lg px-2 py-1 text-xs font-bold text-right"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveChoice(group.id, choice.id)}
                        className="text-neutral-400 hover:text-red-500 p-1"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => handleAddChoice(group.id)}
                    className="text-[#D70F64] font-bold text-[11px] hover:underline flex items-center gap-1 pt-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Choice</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-neutral-200 flex items-center justify-between gap-3">
            {isEditing && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Delete "${name}" permanently?`)) {
                    onDelete();
                    onClose();
                  }
                }}
                className="text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl font-bold flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-700 font-bold text-xs hover:bg-neutral-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#D70F64] hover:bg-[#c20c58] text-white font-extrabold text-xs shadow-md transition-all active:scale-98"
              >
                {isEditing ? "Save Changes" : "Add to Menu"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Embedded Image Picker */}
      {showImagePicker && (
        <ImagePickerModal
          currentImage={image}
          title="Select Dish Photo"
          onSelectImage={(newUrl) => setImage(newUrl)}
          onClose={() => setShowImagePicker(false)}
        />
      )}
    </div>
  );
};
