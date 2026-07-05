export const getTemplateFields = (templates, templateId) => {
  const template = templates.find((t) => t.templateId === templateId);

  const fields = [];

  template?.fieldGroups?.forEach((group) => {
    group.fields?.forEach((field) => {
      fields.push(field);
    });
  });

  return fields;
};
