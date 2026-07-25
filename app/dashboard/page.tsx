import { FeaturedDemoDashboard } from "@/components/FeaturedDemoDashboard";
import { featuredDemoTrack } from "@/data/tracks";
import { featuredDemoProgressPaths } from "@/lib/progress";

export default function DashboardPage() {
  return <FeaturedDemoDashboard track={featuredDemoTrack} progressPaths={featuredDemoProgressPaths} />;
}
