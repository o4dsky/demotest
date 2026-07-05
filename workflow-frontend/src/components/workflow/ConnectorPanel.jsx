import {
  X,
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

import { useEffect, useState } from "react";
import { getTemplateFields } from "../../utils/helpers";
import "react-querybuilder/dist/query-builder.css";
import SqlQueryBuilder from "../SqlQueryBuilder/SqlQueryBuilder";
import ColorPicker from "../ColorPicker/ColorPicker";
import FileUpload from "../FileUpload/FileUpload.jsx";
import CodeEditor from "../CodeEditor/CodeEditor";

// For the code editors (HTML/JSON/SQL), use @uiw/react-textarea-code-editor (lightweight, no build step needed)
// npm install react-querybuilder @uiw/react-textarea-code-editor

const initialForm = {
  name: "",
  fields: [],
  categoryPath: [],
  templateId: "",
  scope: "public",
};

export default function ConnectorPanel({
  isOpen,
  onClose,
  connectors,
  setConnectors,
  connectorSearch,
  setConnectorSearch,
  onOpenCategoryPanel,
  connectorMode,
  onOpenTemplatePanel,
  workflowId,
  selectedNode,
  updateNodeValues,
}) {
  const [expandedCategories, setExpandedCategories] = useState({});

  const [view, setView] = useState("list");

  const [templates, setTemplates] = useState([]);

  const [form, setForm] = useState(initialForm);

  const updateForm = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const createConnector = () => {
    if (!form.name.trim()) return;

    const newConnector = {
      connectorId: crypto.randomUUID(),
      name: form.name,
      type: "connector",
      scope: form.scope,
      workflowId: form.scope === "private" ? workflowId : null,
      categoryPath: form.categoryPath,
      categoryNames: getCategoryNamePath(form.categoryPath),
      templateId: form.templateId,
    };

    const updated = [...connectors, newConnector];

    setConnectors(updated);
    localStorage.setItem("connectors", JSON.stringify(updated));

    setForm(initialForm);
    setView("list");
  };

  const editConnector = () => {
    if (!form.name.trim()) return;

    const template = templates.find((t) => t.templateId === form.templateId);

    // const updatedConnector = {
    //   ...selectedConnector,
    //   name: form.name,
    //   scope: form.scope,
    //   workflowId: form.scope === "private" ? workflowId : null,
    //   categoryPath: form.categoryPath,
    //   categoryNames: getCategoryNamePath(form.categoryPath),
    //   templateId: form.templateId,
    //   templateName: template?.name || "",
    // };

    // const updated = connectors.map((c) =>
    //   c.connectorId === selectedConnector.connectorId ? updatedConnector : c
    // );

    // setConnectors(updated);
    // localStorage.setItem("connectors", JSON.stringify(updated));

    setForm(initialForm);
    setView("list");
  };

  const saveNodeValues = () => {
    if (!selectedNode) return;

    form.fields.forEach((field) => {
      updateNodeValues(selectedNode.id, field.fieldId, field.value || "");
    });

    setView("list");
  };

  const deleteConnector = (connectorId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this connector?"
    );

    if (!confirmDelete) return;

    const updated = connectors.filter((c) => c.connectorId !== connectorId);

    setConnectors(updated);

    localStorage.setItem("connectors", JSON.stringify(updated));
  };

  useEffect(() => {
    setTemplates(
      JSON.parse(localStorage.getItem("connectorTemplates") || "[]")
    );
  }, [isOpen]);

  const categories = JSON.parse(
    localStorage.getItem("connectorCategories") || "[]"
  );

  const getTitle = () => {
    if (view === "create") return "Create Connector";

    if (view === "edit") return "Edit Connector";

    if (view === "view") return "Connector Details";

    return "Connectors";
  };

  const filteredConnectors = connectors.filter((connector) =>
    connector.name.toLowerCase().includes(connectorSearch.toLowerCase())
  );

  const findCategoryById = (items, categoryId) => {
    for (const item of items) {
      if (item.categoryId === categoryId) return item;

      const found = findCategoryById(item.children || [], categoryId);

      if (found) return found;
    }

    return null;
  };

  const getConnectorsForCategory = (categoryId) => {
    return filteredConnectors.filter((connector) => {
      if (!connector.categoryPath?.length) return false;

      return (
        connector.categoryPath[connector.categoryPath.length - 1] === categoryId
      );
    });
  };

  const renderCategoryTree = (items, level = 0) => {
    return items.map((category) => {
      const isExpanded = expandedCategories[category.categoryId];

      const childConnectors = getConnectorsForCategory(category.categoryId);

      return (
        <div
          key={category.categoryId}
          className="mt-3"
          style={{
            marginLeft: level * 16,
          }}
        >
          <button
            onClick={() => {
              setExpandedCategories((prev) => ({
                ...prev,
                [category.categoryId]: !prev[category.categoryId],
              }));
            }}
            className="w-full h-12 rounded-2xl bg-[#111827] border border-white/10 hover:border-cyan-500/30 px-4 flex items-center justify-between transition-all"
          >
            <div className="flex items-center gap-3">
              {isExpanded ? (
                <ChevronDown size={16} className="text-white/60" />
              ) : (
                <ChevronRight size={16} className="text-white/60" />
              )}

              <div className="text-white font-medium">{category.name}</div>
            </div>

            <div className="text-white/40 text-sm">
              {category.children?.length || 0}
            </div>
          </button>

          {isExpanded && (
            <div className="mt-2">
              {category.children?.length > 0 &&
                renderCategoryTree(category.children, level + 1)}

              {childConnectors.map((connector) => (
                <div
                  key={connector.connectorId}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData(
                      "application/reactflow",
                      JSON.stringify(connector)
                    );

                    e.dataTransfer.effectAllowed = "move";
                  }}
                  className="
                  mt-2
                  ml-4
                  bg-[#0f172a]
                  border
                  border-white/10
                  rounded-2xl
                  p-4
                  hover:border-cyan-500/40
                  cursor-pointer
                  transition-all
                "
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-white font-medium">
                        🔌 {connector.name}
                      </div>

                      <div className="text-xs text-white/40 mt-1">
                        {connector.templateName}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();

                          setView("view");
                        }}
                        className="w-8 h-8 rounded-xl bg-[#111827] hover:bg-[#1e293b] flex items-center justify-center"
                      >
                        <Eye size={14} className="text-white" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();

                          deleteConnector(connector.connectorId);
                        }}
                        className="w-8 h-8 rounded-xl bg-red-500/10 hover:bg-red-500 flex items-center justify-center"
                      >
                        <Trash2 size={14} className="text-red-400" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    });
  };

  const getCategoryNamePath = (path) => {
    const names = [];

    const findCategory = (items, categoryId) => {
      for (const item of items) {
        if (item.categoryId === categoryId) return item;

        const found = findCategory(item.children || [], categoryId);

        if (found) return found;
      }

      return null;
    };

    path?.forEach((categoryId) => {
      const category = findCategory(categories, categoryId);

      if (category) {
        names.push(category.name);
      }
    });

    return names.join(" / ");
  };

  useEffect(() => {
    if (!selectedNode?.data?.connector) return;

    if (connectorMode === "view") {
      setView("view");
    }

    if (connectorMode === "node-edit" && selectedNode) {
      setForm({
        name: selectedNode?.data?.connector?.name || "",
        templateId: selectedNode?.data?.connector?.templateId || "",
        categoryPath: selectedNode?.data?.connector?.categoryPath || [],
        scope: selectedNode?.data?.connector?.scope || "public",
        fields: (selectedNode?.data?.nodeFields || []).map((field) => ({
          ...field,
          value: selectedNode?.data?.values?.[field.fieldId] || "",
        })),
      });

      setView("edit");
    }
  }, [selectedNode?.data?.connector, connectorMode]);

  const groupedFields = (form.fields || []).reduce((acc, field) => {
    const group = field.groupName || "General";

    if (!acc[group]) {
      acc[group] = [];
    }

    acc[group].push(field);

    return acc;
  }, {});

  return (
    <div
      className={`absolute top-5 mt-[80px] right-[0px] h-[calc(100vh-40px)] w-[420px] rounded-3xl bg-[#0f172a]/95 backdrop-blur-2xl border border-white/10 z-[100] transition-all duration-300 shadow-2xl overflow-hidden ${
        isOpen
          ? "translate-x-0 opacity-100"
          : "translate-x-[450px] opacity-0 pointer-events-none"
      }
      `}
    >
      <div className="h-20 border-b border-white/10 flex items-center justify-between px-5">
        <div>
          <h2 className="text-2xl font-bold text-white">{getTitle()}</h2>

          <p className="text-white/35 text-sm mt-1">
            Manage reusable connectors
          </p>
        </div>

        <div className="flex items-center gap-3">
          {view !== "list" && (
            <button
              title="Back"
              onClick={() => {
                setView("list");
              }}
              className="w-11 h-11 rounded-xl bg-white flex items-center justify-center transition-all text-md"
            >
              ←
            </button>
          )}

          {view === "list" && (
            <button
              title="Create Connector"
              onClick={() => {
                setForm(initialForm);

                setView("create");
              }}
              className="w-11 h-11 rounded-xl bg-cyan-600 hover:bg-cyan-500 flex items-center justify-center"
            >
              <Plus size={18} className="text-white" />
            </button>
          )}

          <button
            onClick={onClose}
            className="w-11 h-11 rounded-xl bg-[#1e293b] hover:bg-[#273449] flex items-center justify-center"
          >
            <X className="text-white" />
          </button>
        </div>
      </div>

      {view === "list" && (
        <>
          <div className="px-5 pt-3 pb-4">
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
              />

              <input
                value={connectorSearch}
                onChange={(e) => setConnectorSearch(e.target.value)}
                placeholder="Search"
                className="w-full h-10 rounded-xl bg-[#111827] border border-white/5 pl-9 pr-3 text-sm text-white outline-none"
              />
            </div>
          </div>

          <div className="px-5 pb-5 space-y-4 overflow-auto h-[calc(100vh-160px)]">
            {connectorSearch.trim()
              ? filteredConnectors.map((connector) => (
                  <div
                    key={connector.connectorId}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData(
                        "application/reactflow",
                        JSON.stringify(connector)
                      );

                      e.dataTransfer.effectAllowed = "move";
                    }}
                    className="bg-[#111827] border border-white/10 rounded-2xl p-4 hover:border-cyan-500/40 cursor-pointer transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-white font-medium">
                          {connector.name}
                        </div>

                        <div className="text-xs text-white/40 mt-1">
                          {connector.categoryNames}
                        </div>

                        <div className="text-xs text-cyan-400 mt-1">
                          {connector.templateName}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setView("view");
                          }}
                          className="w-8 h-8 rounded-xl bg-[#0f172a]"
                        >
                          <Eye size={14} className="text-white" />
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();

                            setForm({
                              name: connector.name || "",
                              fields: connector.fields || [],
                              categoryPath: connector.categoryPath || [],
                              templateId: connector.templateId || "",
                              scope: connector.scope || "public",
                            });

                            setView("edit");
                          }}
                          className="w-8 h-8 rounded-xl bg-[#0f172a]"
                        >
                          <Pencil size={14} className="text-white" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              : renderCategoryTree(categories)}
          </div>
        </>
      )}

      {(view === "create" || view === "edit") && (
        <div className="p-6 overflow-auto h-[calc(100vh-80px)]">
          <div>
            <label className="text-sm text-white/60">Connector Name</label>

            <input
              value={form.name}
              onChange={(e) => updateForm("name", e.target.value)}
              placeholder="Slack Connector"
              className="
                mt-2
                w-full
                h-12
                rounded-2xl
                bg-[#111827]
                border
                border-white/10
                px-4
                text-white
              "
            />
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between">
              <label className="text-sm text-white/60">Template</label>

              <button
                onClick={onOpenTemplatePanel}
                className="
                  w-8
                  h-8
                  rounded-xl
                  bg-violet-600
                  hover:bg-violet-500
                  flex
                  items-center
                  justify-center
                "
              >
                <Plus size={14} className="text-white" />
              </button>
            </div>

            <select
              value={form.templateId}
              onChange={(e) => {
                const templateId = e.target.value;

                updateForm("templateId", templateId);

                const fields = getTemplateFields(templates, templateId);

                updateForm("fields", fields);
              }}
              className="mt-2 w-full h-12 rounded-2xl bg-[#111827] border border-white/10 px-4 text-white"
            >
              <option value="">Select Template</option>

              {templates.map((template, index) => (
                <option key={index} value={template.templateId}>
                  {template.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5">
            <label className="text-sm text-white/60">Visibility</label>

            <select
              value={form.scope}
              onChange={(e) => updateForm("scope", e.target.value)}
              className="
                mt-2
                w-full
                h-12
                rounded-2xl
                bg-[#111827]
                border
                border-white/10
                px-4
                text-white
              "
            >
              <option value="public">
                Public (Available in all workflows)
              </option>

              <option value="private">Private (Only this workflow)</option>
            </select>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between">
              <label className="text-sm text-white/60">Category</label>

              <button
                onClick={() => {
                  console.log("category panel try to open");
                  onOpenCategoryPanel();
                }}
                className="
                    w-8
                    h-8
                    rounded-xl
                    bg-orange-600
                    hover:bg-orange-500
                    flex
                    items-center
                    justify-center
                "
              >
                <Plus size={14} className="text-white" />
              </button>
            </div>

            <div className="space-y-3 mt-3">
              {(() => {
                const dropdowns = [];

                let currentItems = categories;

                let level = 0;

                while (currentItems && currentItems.length > 0) {
                  const currentLevel = level;

                  const selectedId = form.categoryPath[currentLevel] || "";

                  dropdowns.push(
                    <select
                      key={currentLevel}
                      value={selectedId}
                      onChange={(e) => {
                        const value = e.target.value;

                        const updated = [...form.categoryPath];
                        updated[currentLevel] = value;

                        updateForm(
                          "categoryPath",
                          updated.slice(0, currentLevel + 1)
                        );
                      }}
                      className="
                        w-full
                        h-12
                        rounded-2xl
                        bg-[#111827]
                        border
                        border-white/10
                        px-4
                        text-white
                      "
                    >
                      <option value="">Select Category</option>

                      {currentItems.map((cat) => (
                        <option key={cat.categoryId} value={cat.categoryId}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  );

                  if (!selectedId) break;

                  const selectedCategory = currentItems.find(
                    (cat) => cat.categoryId === selectedId
                  );

                  if (
                    !selectedCategory ||
                    !selectedCategory.children ||
                    selectedCategory.children.length === 0
                  ) {
                    break;
                  }

                  currentItems = selectedCategory.children;

                  level++;
                }

                return dropdowns;
              })()}
            </div>
          </div>

          <div className="space-y-4 mt-8">
            {Object.entries(groupedFields).map(([groupName, fields]) => (
              <div
                key={groupName}
                className="mb-6 p-4 rounded-2xl bg-[#111827] border border-white/10"
              >
                <h3 className="text-white font-semibold mb-4">{groupName}</h3>

                <div className="space-y-4">
                  {fields.map((field) =>
                    selectedNode ? (
                      <FieldRenderer
                        key={field.fieldId}
                        field={field}
                        fields={form.fields}
                        setFields={(fields) => updateForm("fields", fields)}
                        selectedNode={selectedNode}
                        updateNodeValues={updateNodeValues}
                      />
                    ) : (
                      <div
                        key={field.fieldId}
                        className="rounded-xl border border-white/10 bg-[#0f172a] p-3"
                      >
                        <div className="text-white font-medium">
                          {field.label}
                        </div>

                        <div className="mt-1 text-xs text-cyan-400">
                          Type: {field.type}
                        </div>

                        {field.required && (
                          <div className="mt-1 text-xs text-red-400">
                            Required
                          </div>
                        )}
                      </div>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => {
              if (connectorMode === "node-edit") {
                saveNodeValues();
              } else if (view === "edit") {
                editConnector();
              } else {
                createConnector();
              }
            }}
          >
            {connectorMode === "node-edit"
              ? "Save Values"
              : view === "edit"
              ? "Update Connector"
              : "Save Connector"}
          </button>
        </div>
      )}

      {view === "view" && selectedNode.data.connector && (
        <div className="p-6 overflow-auto h-[calc(100vh-80px)]">
          <div className="space-y-5">
            <div>
              <div className="text-sm text-white/50">Name</div>

              <div className="text-xl text-white font-semibold mt-2">
                {selectedNode.data.connector.name}
              </div>
            </div>

            <div>
              <div className="text-sm text-white/50">Category</div>

              <div className="text-white mt-2">
                {selectedNode.data.connector.categoryNames}
              </div>
            </div>

            <div>
              <div className="text-sm text-white/50">Template</div>

              <div className="text-white mt-2">
                {selectedNode.data.connector.templateName}
              </div>
            </div>

            <div>
              <div className="text-sm text-white/50 mb-4">Values</div>

              <div className="space-y-4">
                {selectedNode?.data?.nodeFields?.map((field) => (
                  <div
                    key={field.fieldId}
                    className="bg-[#111827] border border-white/10 rounded-2xl p-4"
                  >
                    <div className="text-sm text-white/50">{field.label}</div>

                    <div className="text-white mt-2">
                      {selectedNode?.data?.values?.[field.fieldId] || "-"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FieldRenderer({
  field,
  fields,
  setFields,
  selectedNode,
  updateNodeValues,
}) {
  const updateValue = (value) => {
    setFields(
      fields.map((f) => (f.fieldId === field.fieldId ? { ...f, value } : f))
    );
    if (selectedNode) updateNodeValues(selectedNode.id, field.fieldId, value);
  };

  const baseInput = `
    mt-2 w-full h-12 rounded-2xl bg-[#0f172a] border border-white/10 px-4 text-white
    focus:outline-none focus:border-white/30 transition-colors
  `;

  const baseTextarea = `
    mt-2 w-full min-h-[120px] rounded-2xl bg-[#0f172a] border border-white/10
    px-4 py-3 text-white focus:outline-none focus:border-white/30 transition-colors resize-y
  `;

  const renderField = () => {
    switch (field.type) {
      case "text":
      case "email":
      case "password":
      case "url":
      case "number":
        return (
          <input
            type={
              field.type === "number"
                ? "number"
                : field.type === "password"
                ? "password"
                : field.type === "email"
                ? "email"
                : field.type === "url"
                ? "url"
                : "text"
            }
            value={field.value || ""}
            onChange={(e) => updateValue(e.target.value)}
            className={baseInput}
          />
        );

      case "textarea":
        return (
          <textarea
            value={field.value || ""}
            onChange={(e) => updateValue(e.target.value)}
            className={baseTextarea}
          />
        );

      case "editor":
      case "json":
        return (
          <CodeEditor
            value={field.value || ""}
            language={field.type === "editor" ? "html" : "json"}
            onChange={updateValue}
          />
        );

      case "sql":
        return (
          <SqlQueryBuilder
            value={field.value}
            fields={field.queryFields || []}
            onChange={updateValue}
          />
        );

      case "prompt":
        return (
          <textarea
            value={field.value || ""}
            onChange={(e) => updateValue(e.target.value)}
            placeholder="Write your AI prompt…"
            className={`${baseTextarea} min-h-[160px] font-mono text-sm`}
          />
        );

      case "boolean":
        return (
          <select
            value={field.value ?? ""}
            onChange={(e) => updateValue(e.target.value)}
            className={baseInput}
          >
            <option value="">Select</option>
            <option value="true">True</option>
            <option value="false">False</option>
          </select>
        );

      case "select":
        return (
          <select
            value={field.value || ""}
            onChange={(e) => updateValue(e.target.value)}
            className={baseInput}
          >
            <option value="">Select…</option>
            {(field.options || []).map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        );

      case "multiselect":
        return (
          <MultiSelect
            options={field.options || []}
            value={field.value || []}
            onChange={updateValue}
          />
        );

      case "radio":
        return (
          <div className="mt-2 flex flex-col gap-2">
            {(field.options || []).map((opt) => (
              <label
                key={opt.value}
                className="flex items-center gap-2 cursor-pointer text-white text-sm"
              >
                <input
                  type="radio"
                  name={field.fieldId}
                  value={opt.value}
                  checked={field.value === opt.value}
                  onChange={() => updateValue(opt.value)}
                  className="accent-blue-500"
                />
                {opt.label}
              </label>
            ))}
          </div>
        );

      case "checkbox":
        return (
          <div className="mt-2 flex flex-col gap-2">
            {(field.options || []).map((opt) => {
              const checked = (field.value || []).includes(opt.value);
              return (
                <label
                  key={opt.value}
                  className="flex items-center gap-2 cursor-pointer text-white text-sm"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      const next = checked
                        ? (field.value || []).filter((v) => v !== opt.value)
                        : [...(field.value || []), opt.value];
                      updateValue(next);
                    }}
                    className="accent-blue-500"
                  />
                  {opt.label}
                </label>
              );
            })}
          </div>
        );

      case "date":
        return (
          <input
            type="date"
            value={field.value || ""}
            onChange={(e) => updateValue(e.target.value)}
            className={`${baseInput} [color-scheme:dark]`}
          />
        );

      case "file":
        return <FileUpload value={field.value} onChange={updateValue} />;

      case "color":
        return (
          <ColorPicker
            value={field.value || "#000000"}
            onChange={updateValue}
          />
        );

      case "function":
        return (
          <input
            type="text"
            value={field.value || ""}
            onChange={(e) => updateValue(e.target.value)}
            placeholder="Function Name"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white"
          />
        );

      default:
        return (
          <input
            type="text"
            value={field.value || ""}
            onChange={(e) => updateValue(e.target.value)}
            className={baseInput}
          />
        );
    }
  };

  return (
    <div className="mb-4">
      <label className="text-sm text-white/60">{field.label}</label>
      {renderField()}
    </div>
  );
}
