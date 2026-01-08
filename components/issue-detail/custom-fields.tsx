import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CustomFieldsProps {
  fields: Record<string, any>;
}

export function CustomFields({ fields }: CustomFieldsProps) {
  // Filter for custom fields (usually start with customfield_)
  // For demo, we might just list known ones or all customfields
  const customFields = Object.entries(fields).filter(([key, value]) => 
    key.startsWith("customfield_") && value !== null && typeof value !== 'object'
  );

  if (customFields.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Custom Fields</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {customFields.map(([key, value]) => (
          <div key={key} className="flex justify-between text-sm border-b pb-1 last:border-0 last:pb-0">
             <span className="text-slate-500 font-mono text-xs">{key}</span>
             <span className="font-medium truncate max-w-[200px]">{String(value)}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
