import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { Loading } from "@/components/site/ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";
import { Overview, Applications, Users, TeamAdmin, GalleryAdmin, ContentAdmin, Messages } from "@/components/admin/panels";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [...pageHead("Admin", "Manage CIA club membership, team, gallery and website content.").meta, { name: "robots", content: "noindex" }] }),
  component: Admin,
});

function Admin() {
  const { isAdmin, loading } = useAuth();
  if (loading) return <Loading />;
  if (!isAdmin)
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-bold">Access denied</h1>
        <p className="mt-2 text-muted-foreground">This area is for club administrators only.</p>
        <Button asChild className="mt-6 rounded-full"><Link to="/dashboard">Go to my account</Link></Button>
        <Button asChild variant="outline" className="mt-3"><Link to="/admin-preview">Open frontend preview</Link></Button>
      </div>
    );
  const tabs = [["overview", "Overview", Overview], ["applications", "Applications", Applications], ["users", "Users", Users], ["team", "Team", TeamAdmin], ["gallery", "Gallery", GalleryAdmin], ["content", "Content", ContentAdmin], ["messages", "Messages", Messages]] as const;
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold">Admin dashboard</h1>
      <Button asChild variant="outline" className="mt-3"><Link to="/admin-preview">Open frontend preview</Link></Button>
      <Tabs defaultValue="overview" className="mt-6">
        <TabsList className="flex h-auto flex-wrap justify-start">{tabs.map(([v, l]) => <TabsTrigger key={v} value={v}>{l}</TabsTrigger>)}</TabsList>
        {tabs.map(([v, , C]) => <TabsContent key={v} value={v} className="mt-6"><C /></TabsContent>)}
      </Tabs>
    </div>
  );
}
