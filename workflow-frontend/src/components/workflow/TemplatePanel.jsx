import { X, Plus, Trash2, Pencil, Eye, Search, Users } from "lucide-react";

import { useState } from "react";

export default function TemplatePanel({ isOpen, onClose }) {
  const [templates, setTemplates] = useState(
    JSON.parse(localStorage.getItem("connectorTemplates") || "[]")
  );

  const [templateName, setTemplateName] = useState("");

  const [category, setCategory] = useState("");

  const [fieldGroups, setFieldGroups] = useState([]);

  const [view, setView] = useState("list");

  const [selectedTemplate, setSelectedTemplate] = useState(null);

  const [templateSearch, setTemplateSearch] = useState("");

  const saveTemplate = async () => {
    if (!templateName.trim()) return;

    const newTemplate = {
      templateId: selectedTemplate?.templateId || crypto.randomUUID(),

      name: templateName,

      category,

      fieldGroups,
    };

    let updated = [];

    if (selectedTemplate) {
      updated = templates.map((t) =>
        t.templateId === selectedTemplate.templateId ? newTemplate : t
      );
    } else {
      updated = [...templates, newTemplate];
    }

    setTemplates(updated);

    localStorage.setItem("connectorTemplates", JSON.stringify(updated));

    await fetch("http://localhost:4000/api/templates/save", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newTemplate),
    });

    setTemplateName("");
    setCategory("");
    setFieldGroups([]);

    setSelectedTemplate(null);

    setView("list");
  };

  const addFieldGroup = () => {
    setFieldGroups((prev) => [
      ...prev,
      {
        groupId: crypto.randomUUID(),
        name: "",
        fields: [],
      },
    ]);
  };

  const addField = (groupId) => {
    setFieldGroups((prev) =>
      prev.map((group) =>
        group.groupId === groupId
          ? {
              ...group,
              fields: [
                ...group.fields,
                {
                  fieldId: crypto.randomUUID(),
                  label: "",
                  type: "text",
                },
              ],
            }
          : group
      )
    );
  };

  const updateGroupName = (groupId, value) => {
    setFieldGroups((prev) =>
      prev.map((group) =>
        group.groupId === groupId
          ? {
              ...group,
              name: value,
            }
          : group
      )
    );
  };

  const deleteFieldGroup = (groupId) => {
    setFieldGroups((prev) => prev.filter((group) => group.groupId !== groupId));
  };

  const updateField = (groupId, fieldId, key, value) => {
    setFieldGroups((prev) =>
      prev.map((group) =>
        group.groupId === groupId
          ? {
              ...group,
              fields: group.fields.map((field) =>
                field.fieldId === fieldId
                  ? {
                      ...field,
                      [key]: value,
                    }
                  : field
              ),
            }
          : group
      )
    );
  };

  const deleteField = (groupId, fieldId) => {
    setFieldGroups((prev) =>
      prev.map((group) =>
        group.groupId === groupId
          ? {
              ...group,
              fields: group.fields.filter((field) => field.fieldId !== fieldId),
            }
          : group
      )
    );
  };

  // =========================================
  // DELETE TEMPLATE
  // =========================================

  const deleteTemplate = (templateId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this template?"
    );

    if (!confirmDelete) return;

    const updated = templates.filter((t) => t.templateId !== templateId);

    setTemplates(updated);

    localStorage.setItem("connectorTemplates", JSON.stringify(updated));
  };

  // =========================================
  // TITLE
  // =========================================

  const getTitle = () => {
    if (view === "view") return "Template Details";

    if (view === "edit") return "Edit Template";

    if (view === "create") return "Create Template";

    return "Templates";
  };

  const filteredTemplates = templates.filter((template) =>
    template.name.toLowerCase().includes(templateSearch.toLowerCase())
  );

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
          isOpen ? "translate-x-0 opacity-100" : "translate-x-[450px] opacity-0"
        }
      `}
    >
      {/* HEADER */}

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
          <h2 className="text-2xl font-bold text-white">{getTitle()}</h2>

          <p className="text-white/35 text-sm mt-1">
            Connector field structures
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* BACK */}

          {view !== "list" && (
            <button
              title="Back"
              onClick={() => {
                setView("list");
                setSelectedTemplate(null);
                setTemplateName("");
                setCategory("");
                setFieldGroups([]);
              }}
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
              ←
            </button>
          )}

          {/* CREATE */}

          {view === "list" && (
            <button
              title="Create Template"
              onClick={() => {
                setTemplateName("");
                setCategory("");
                setFieldGroups([]);
                setSelectedTemplate(null);
                setView("create");
              }}
              className="
                w-11
                h-11
                rounded-xl
                bg-violet-600
                hover:bg-violet-500
                flex
                items-center
                justify-center
              "
            >
              <Plus className="text-white" />
            </button>
          )}

          {/* CLOSE */}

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
      </div>

      {/* LIST VIEW */}

      {view === "list" && (
        <div className="h-[calc(100vh-80px)] flex flex-col">
          <div className="px-5 pt-3 pb-4">
            <div className="relative">
              <Search
                size={14}
                className="
                    absolute
                    left-3
                    top-1/2
                    -translate-y-1/2
                    text-white/30
                "
              />

              <input
                value={templateSearch}
                onChange={(e) => setTemplateSearch(e.target.value)}
                placeholder="Search templates"
                className="
                    w-full
                    h-10
                    rounded-xl
                    bg-[#111827]
                    border
                    border-white/5
                    pl-9
                    pr-3
                    text-sm
                    text-white
                    outline-none
                    focus:border-violet-500/40
                    "
              />
            </div>
          </div>

          {/* TEMPLATE LIST */}

          <div className="px-5 pb-5 space-y-4 overflow-auto flex-1">
            {filteredTemplates.map((template) => (
              <div
                key={template.templateId}
                className="
            bg-[#111827]
            border
            border-white/10
            rounded-2xl
            p-4
            flex
            items-center
            justify-between
          "
              >
                <div>
                  <div className="text-white font-medium">{template.name}</div>

                  <div className="text-xs text-white/40 mt-1">
                    {template.fieldGroups?.reduce(
                      (total, group) => total + group.fields.length,
                      0
                    ) || 0}{" "}
                    fields
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedTemplate(template);

                      setView("view");
                    }}
                    className="
                w-10
                h-10
                rounded-xl
                bg-[#0f172a]
                hover:bg-[#1e293b]
                flex
                items-center
                justify-center
              "
                  >
                    <Eye size={16} className="text-white" />
                  </button>

                  {/* EDIT */}

                  <button
                    onClick={() => {
                      setSelectedTemplate(template);

                      setTemplateName(template.name || "");
                      setCategory(template.category || "");
                      setFieldGroups(template.fieldGroups || []);

                      setView("edit");
                    }}
                    className="
                      w-10
                      h-10
                      rounded-xl
                      bg-[#0f172a]
                      hover:bg-[#1e293b]
                      flex
                      items-center
                      justify-center
                    "
                  >
                    <Pencil size={16} className="text-white" />
                  </button>

                  <button
                    onClick={() => deleteTemplate(template.templateId)}
                    className="
                w-10
                h-10
                rounded-xl
                bg-red-500/10
                hover:bg-red-500
                flex
                items-center
                justify-center
              "
                  >
                    <Trash2 size={16} className="text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(view === "create" || view === "edit") && (
        <div className="p-6 overflow-auto h-[calc(100vh-80px)]">
          <div>
            <label className="text-sm text-white/60">Template Name</label>

            <input
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="Template Name"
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
            <label className="text-sm text-white/60">Category Name</label>

            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Database"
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
                outline-none
                focus:border-violet-500/40
              "
            />
          </div>

          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Field Groups</h3>

              <button
                onClick={addFieldGroup}
                className="h-10 w-10 flex items-center justify-center rounded-xl bg-violet-600 text-white hover:bg-violet-500"
                title="Add Group"
              >
                <div className="relative">
                  <Users size={18} />
                  <Plus size={10} className="absolute -right-1 -top-1" />
                </div>
              </button>
            </div>

            {fieldGroups.map((group) => (
              <div
                key={group.groupId}
                className="mb-6 bg-[#111827] border border-white/10 rounded-2xl p-4"
              >
                <div className="flex gap-2 mb-4">
                  <input
                    value={group.name}
                    onChange={(e) =>
                      updateGroupName(group.groupId, e.target.value)
                    }
                    placeholder="Group Name"
                    className="
          flex-1
          h-11
          rounded-xl
          bg-[#0f172a]
          border
          border-white/10
          px-4
          text-white
        "
                  />

                  <button
                    onClick={() => deleteFieldGroup(group.groupId)}
                    className="
          w-11
          h-11
          rounded-xl
          bg-red-500/10
        "
                  >
                    <Trash2 size={16} className="text-red-400" />
                  </button>
                </div>

                <button
                  onClick={() => addField(group.groupId)}
                  className="h-10 w-10 flex items-center justify-center rounded-xl bg-cyan-600 text-white mb-4 hover:bg-cyan-500"
                  title="Add Field"
                >
                  <Plus size={18} />
                </button>

                {group.fields.map((field) => (
                  <div
                    key={field.fieldId}
                    className="mb-3 rounded-xl bg-[#0f172a] p-3"
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        value={field.label}
                        onChange={(e) =>
                          updateField(
                            group.groupId,
                            field.fieldId,
                            "label",
                            e.target.value
                          )
                        }
                        placeholder="Field Label"
                        className="
                          h-11
                          rounded-xl
                          bg-[#020617]
                          px-4
                          text-white
                        "
                      />

                      <select
                        value={field.type}
                        onChange={(e) =>
                          updateField(
                            group.groupId,
                            field.fieldId,
                            "type",
                            e.target.value
                          )
                        }
                        className="h-11 rounded-xl bg-[#020617] px-4 text-white"
                      >
                        <option value="text">Text</option>
                        <option value="textarea">Textarea</option>
                        <option value="editor">HTML Editor</option>
                        <option value="json">JSON Editor</option>
                        <option value="sql">SQL Editor</option>
                        <option value="prompt">AI Prompt</option>
                        <option value="email">Email</option>
                        <option value="password">Password</option>
                        <option value="url">URL</option>
                        <option value="number">Number</option>
                        <option value="boolean">Boolean</option>
                        <option value="select">Dropdown</option>
                        <option value="date">Date</option>
                        <option value="file">File</option>
                        <option value="function">Function</option>
                        <option value="color">Color</option>
                        <option value="multiselect">Multi Select</option>
                        <option value="radio">Radio</option>
                        <option value="checkbox">Checkbox</option>
                      </select>
                    </div>

                    <button
                      onClick={() => deleteField(group.groupId, field.fieldId)}
                      className="mt-3 h-9 w-9 rounded-lg bg-red-500/10 text-red-400 flex items-center justify-center hover:bg-red-500/20"
                      title="Delete Field"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <button
            onClick={saveTemplate}
            className="
              w-full
              h-12
              rounded-2xl
              bg-emerald-600
              hover:bg-emerald-500
              mt-8
              text-white
              font-semibold
            "
          >
            Save Template
          </button>
        </div>
      )}

      {view === "view" && selectedTemplate && (
        <div className="p-6 overflow-auto h-[calc(100vh-80px)]">
          <div>
            <div className="text-sm text-white/50">Template Name</div>

            <div className="text-2xl font-bold text-white mt-2">
              {selectedTemplate.name}
            </div>
          </div>
          <div className="mt-8">
            {selectedTemplate.fieldGroups?.map((group) => (
              <div key={group.groupId} className="mb-6">
                <h3 className="text-lg text-white mb-3">{group.name}</h3>

                {group.fields.map((field) => (
                  <div
                    key={field.fieldId}
                    className="bg-[#111827] border border-white/10 rounded-xl p-3 mb-2"
                  >
                    <div className="text-white">{field.label}</div>

                    <div className="text-white/50 text-sm">{field.type}</div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
