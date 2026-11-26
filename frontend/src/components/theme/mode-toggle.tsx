"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
export default function ModeToggle() {
  const { setTheme, theme } = useTheme();

  function toggleTheme() {
    theme == "light" ? setTheme("dark") : setTheme("light");
  }

  return (
    <Button variant="secondary" size="icon-xl" onClick={toggleTheme}>
      {theme == "light" ? <Sun /> : <Moon />}
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
