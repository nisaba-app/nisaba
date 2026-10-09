import { Book as BookIcon, Users, Globe, PenTool } from "lucide-react";
import { Toggle } from "@/components/ui/toggle";
import { AGGREGATE_CATEGORY } from "@/lib/search/request-params";

export interface CategoryToggleProps {
  category: string;
  onCategoryChange: (c: string) => void;
}

export function CategoryToggle({
  category,
  onCategoryChange,
}: CategoryToggleProps) {
  return (
    <div className="flex items-center gap-2">
      <Toggle
        pressed={category === AGGREGATE_CATEGORY}
        onPressedChange={() => onCategoryChange(AGGREGATE_CATEGORY)}
        aria-label="All"
      >
        <Globe className="size-4" />
        <span className="ml-1 phone:hidden tablet:inline desktop:inline">
          All
        </span>
        <span className="ml-1 phone:inline tablet:hidden desktop:hidden">
          {category === AGGREGATE_CATEGORY ? "All" : ""}
        </span>
      </Toggle>
      <Toggle
        pressed={category === "Books"}
        onPressedChange={() => onCategoryChange("Books")}
      >
        <BookIcon className="size-4" />
        <span className="ml-1 phone:hidden tablet:inline desktop:inline">
          Books
        </span>
        <span className="ml-1 phone:inline tablet:hidden desktop:hidden">
          {category === "Books" ? "Books" : ""}
        </span>
      </Toggle>
      <Toggle
        pressed={category === "Authors"}
        onPressedChange={() => onCategoryChange("Authors")}
      >
        <PenTool className="size-4" />
        <span className="ml-1 phone:hidden tablet:inline desktop:inline">
          Authors
        </span>
        <span className="ml-1 phone:inline tablet:hidden desktop:hidden">
          {category === "Authors" ? "Authors" : ""}
        </span>
      </Toggle>
      <Toggle
        pressed={category === "Users"}
        onPressedChange={() => onCategoryChange("Users")}
      >
        <Users className="size-4" />
        <span className="ml-1 phone:hidden tablet:inline desktop:inline">
          Users
        </span>
        <span className="ml-1 phone:inline tablet:hidden desktop:hidden">
          {category === "Users" ? "Users" : ""}
        </span>
      </Toggle>
    </div>
  );
}
