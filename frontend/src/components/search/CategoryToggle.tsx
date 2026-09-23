import { Book as BookIcon, User, Users, Globe } from "lucide-react";
import { Toggle } from "@/components/ui/toggle";

export interface CategoryToggleProps {
  category: string;
  onCategoryChange: (c: string) => void;
}

export function CategoryToggle({ category, onCategoryChange }: CategoryToggleProps) {
  return (
    <div className="flex items-center gap-2">
      <Toggle pressed={category === "All"} onPressedChange={() => onCategoryChange("All")} aria-label="All">
        <Globe className="size-4 mr-1" /> All
      </Toggle>
      <Toggle pressed={category === "Books"} onPressedChange={() => onCategoryChange("Books")}>
        <BookIcon className="size-4 mr-1" /> Books
      </Toggle>
      <Toggle pressed={category === "Authors"} onPressedChange={() => onCategoryChange("Authors")}>
        <User className="size-4 mr-1" /> Authors
      </Toggle>
      <Toggle pressed={category === "Users"} onPressedChange={() => onCategoryChange("Users")}>
        <Users className="size-4 mr-1" /> Users
      </Toggle>
    </div>
  );
}
