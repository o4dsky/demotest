import QueryBuilder, { formatQuery } from "react-querybuilder";
import "react-querybuilder/dist/query-builder.css";

export default function SqlQueryBuilder({ value, fields = [], onChange }) {
  const defaultQuery = { combinator: "and", rules: [] };
  const query =
    typeof value === "string" ? defaultQuery : value || defaultQuery;

  const handleChange = (q) => {
    onChange(q);
  };

  const fallbackFields = fields.length
    ? fields
    : [
        { name: "id", label: "ID" },
        { name: "name", label: "Name" },
      ];

  return (
    <div className="mt-2 rounded-2xl border border-white/10 bg-[#0f172a] p-3 sql-qb-wrapper">
      <QueryBuilder
        fields={fallbackFields}
        query={query}
        onQueryChange={handleChange}
        controlClassnames={{
          queryBuilder: "text-white text-sm",
          ruleGroup: "bg-white/5 rounded-xl p-3 border border-white/10",
          rule: "flex flex-wrap gap-2 items-center",
          combinators:
            "bg-[#1e293b] border border-white/10 rounded-lg px-2 py-1 text-white text-xs",
          addRule:
            "bg-blue-600 hover:bg-blue-500 text-white text-xs px-3 py-1 rounded-lg",
          addGroup:
            "bg-purple-700 hover:bg-purple-600 text-white text-xs px-3 py-1 rounded-lg",
          removeGroup: "text-red-400 hover:text-red-300 text-xs",
          removeRule: "text-red-400 hover:text-red-300 text-xs",
          fields:
            "bg-[#1e293b] border border-white/10 rounded-lg px-2 py-1 text-white text-xs",
          operators:
            "bg-[#1e293b] border border-white/10 rounded-lg px-2 py-1 text-white text-xs",
          value:
            "bg-[#1e293b] border border-white/10 rounded-lg px-2 py-1 text-white text-xs w-28",
        }}
      />
      <pre className="mt-3 text-xs text-green-400/70 font-mono overflow-x-auto whitespace-pre-wrap">
        {formatQuery(query, "sql")}
      </pre>
    </div>
  );
}
