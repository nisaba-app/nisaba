import { Button } from "../ui/button";

export default function ExportDataButton() {
  return (
    <div className="flex flex-col gap-2">
      <h2>Download your data</h2>
      <p className="text-sm text-muted-foreground">
        Download a copy of your data (profile, comments, discussions,
        favourites, messages sent and sessions) in a JSON format
      </p>
      <Button variant="outline" className="w-fit">
        <a href={`http://localhost:3001/api/me/export`}>Download my data</a>
      </Button>
    </div>
  );
}
