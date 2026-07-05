import {
  X,
  Plus,
  ChevronRight,
  ChevronDown,
  Folder,
  Trash2,
} from "lucide-react";

import { useState } from "react";

export default function CategoryPanel({ isOpen, onClose }) {
  const [categories, setCategories] = useState(
    JSON.parse(localStorage.getItem("connectorCategories") || "[]")
  );

  const [categoryName, setCategoryName] = useState("");

  const [selectedParent, setSelectedParent] = useState(null);

  const [expanded, setExpanded] = useState({});

  const saveCategories = (updated) => {
    setCategories(updated);

    localStorage.setItem("connectorCategories", JSON.stringify(updated));
  };

  const addCategory = () => {
    if (!categoryName.trim()) return;

    const newCategory = {
      categoryId: crypto.randomUUID(),

      name: categoryName,

      children: [],
    };

    let updated = [];

    if (!selectedParent) {
      updated = [...categories, newCategory];
    } else {
      const addToTree = (items) => {
        return items.map((item) => {
          if (item.categoryId === selectedParent) {
            return {
              ...item,

              children: [...item.children, newCategory],
            };
          }

          return {
            ...item,

            children: addToTree(item.children),
          };
        });
      };

      updated = addToTree(categories);
    }

    saveCategories(updated);

    setCategoryName("");

    setSelectedParent(null);
  };

  const deleteCategory = (categoryId) => {
    const confirmDelete = window.confirm(
      "Delete this category and all subcategories?"
    );

    if (!confirmDelete) return;

    const removeFromTree = (items) => {
      return items
        .filter((item) => item.categoryId !== categoryId)
        .map((item) => ({
          ...item,

          children: removeFromTree(item.children),
        }));
    };

    const updated = removeFromTree(categories);

    saveCategories(updated);
  };

  const toggleExpand = (categoryId) => {
    setExpanded((prev) => ({
      ...prev,

      [categoryId]: !prev[categoryId],
    }));
  };

  const renderTree = (items, level = 0) => {
    return items.map((item) => {
      const isExpanded = expanded[item.categoryId];

      return (
        <div key={item.categoryId} className="mt-2">
          <div
            className="
              h-12
              rounded-2xl
              bg-[#111827]
              border
              border-white/10
              px-3
              flex
              items-center
              justify-between
            "
            style={{
              marginLeft: level * 18,
            }}
          >
            {/* LEFT */}

            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleExpand(item.categoryId)}
                className="
                  w-6
                  h-6
                  rounded-lg
                  hover:bg-white/5
                  flex
                  items-center
                  justify-center
                "
              >
                {item.children?.length > 0 ? (
                  isExpanded ? (
                    <ChevronDown size={14} className="text-white/60" />
                  ) : (
                    <ChevronRight size={14} className="text-white/60" />
                  )
                ) : (
                  <div className="w-[14px]" />
                )}
              </button>

              <Folder size={16} className="text-violet-400" />

              <div className="text-white text-sm">{item.name}</div>
            </div>

            {/* ACTIONS */}

            <div className="flex items-center gap-2">
              {/* ADD SUBCATEGORY */}

              <button
                onClick={() => setSelectedParent(item.categoryId)}
                className="
                  w-8
                  h-8
                  rounded-xl
                  hover:bg-[#1e293b]
                  flex
                  items-center
                  justify-center
                "
              >
                <Plus size={14} className="text-white" />
              </button>

              {/* DELETE */}

              <button
                onClick={() => deleteCategory(item.categoryId)}
                className="
                  w-8
                  h-8
                  rounded-xl
                  hover:bg-red-500
                  flex
                  items-center
                  justify-center
                "
              >
                <Trash2 size={14} className="text-red-400" />
              </button>
            </div>
          </div>

          {/* CHILDREN */}

          {isExpanded && item.children?.length > 0 && (
            <div className="mt-2">{renderTree(item.children, level + 1)}</div>
          )}
        </div>
      );
    });
  };

  return (
    <div
      className={`
        absolute
        top-5
        right-[0px]
        mt-[80px]
        h-[calc(100vh-40px)]
        w-[420px]
        rounded-3xl
        bg-[#0f172a]/95
        backdrop-blur-2xl
        border
        border-white/10
        z-[100]
        transition-all
        duration-300
        shadow-2xl
        overflow-hidden

        ${
          isOpen
            ? "translate-x-0 opacity-100"
            : "translate-x-[450px] opacity-0 pointer-events-none"
        }
      `}
    >
      <div
        className="
          h-20
          border-b
          border-white/10
          flex
          items-center
          justify-between
          px-5
        "
      >
        <div>
          <h2 className="text-2xl font-bold text-white">Categories</h2>

          <p className="text-white/35 text-sm mt-1">Connector hierarchy</p>
        </div>

        <button
          onClick={onClose}
          className="
            w-11
            h-11
            rounded-xl
            bg-[#1e293b]
            hover:bg-[#273449]
            flex
            items-center
            justify-center
          "
        >
          <X className="text-white" />
        </button>
      </div>

      {/* CREATE */}

      <div className="p-5 border-b border-white/10">
        <div className="text-sm text-white/50 mb-3">
          {selectedParent ? "Create Subcategory" : "Create Category"}
        </div>

        <div className="flex gap-3">
          <input
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            placeholder={selectedParent ? "Subcategory name" : "Category name"}
            className="
              flex-1
              h-12
              rounded-2xl
              bg-[#111827]
              border
              border-white/10
              px-4
              text-white
              outline-none
            "
          />

          <button
            onClick={addCategory}
            className="
              w-12
              h-12
              rounded-2xl
              bg-violet-600
              hover:bg-violet-500
              flex
              items-center
              justify-center
            "
          >
            <Plus className="text-white" />
          </button>
        </div>

        {selectedParent && (
          <button
            onClick={() => setSelectedParent(null)}
            className="
              mt-3
              text-sm
              text-red-400
            "
          >
            Cancel subcategory
          </button>
        )}
      </div>

      {/* TREE */}

      <div
        className="
          p-5
          overflow-auto
          h-[calc(100vh-170px)]
        "
      >
        {categories.length === 0 ? (
          <div
            className="
              text-center
              text-white/40
              mt-20
            "
          >
            No categories created
          </div>
        ) : (
          renderTree(categories)
        )}
      </div>
    </div>
  );
}
