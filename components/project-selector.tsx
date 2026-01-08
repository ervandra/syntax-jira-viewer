"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { JiraProject } from "@/types/jira";

interface ProjectSelectorProps {
    initialProjects?: JiraProject[];
}

export function ProjectSelector({ initialProjects = [] }: ProjectSelectorProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [project, setProject] = useState(searchParams.get("project") || "");
  const [mode, setMode] = useState<"select" | "input">(initialProjects.length > 0 ? "select" : "input");

  const handleSelect = (value: string) => {
      setProject(value);
      router.push(`/?project=${value}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (project.trim()) {
      router.push(`/?project=${project.trim()}`);
    }
  };

  if (mode === "select" && initialProjects.length > 0) {
      return (
          <div className="flex w-full max-w-sm items-center space-x-2">
             <Select value={project} onValueChange={handleSelect}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select Project" />
                </SelectTrigger>
                <SelectContent>
                    {initialProjects.map((p) => (
                        <SelectItem key={p.id} value={p.key}>
                            {p.name} ({p.key})
                        </SelectItem>
                    ))}
                </SelectContent>
             </Select>
             <Button variant="ghost" size="sm" onClick={() => setMode("input")}>Manual Input</Button>
          </div>
      );
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-sm items-center space-x-2">
      <Input
        type="text"
        placeholder="Enter Project Key (e.g., PROJ)"
        value={project}
        onChange={(e) => setProject(e.target.value)}
      />
      <Button type="submit">Load Issues</Button>
      {initialProjects.length > 0 && (
         <Button variant="ghost" size="sm" onClick={() => setMode("select")}>List</Button>
      )}
    </form>
  );
}
