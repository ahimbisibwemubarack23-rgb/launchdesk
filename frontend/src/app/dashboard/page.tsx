import { Metadata } from 'next';
import Link from 'next/link';
import { 
  User, 
  Briefcase, 
  Bookmark, 
  Clock, 
  TrendingUp, 
  Calendar,
  Settings,
  LogOut,
  ArrowRight
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Dashboard | LaunchDesk',
  description: 'Your personal LaunchDesk dashboard - manage saved tools, opportunities, and track your progress.',
};

// Mock data - In production, fetch from API
async function getUserData() {
  return {
    user: {
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@example.com',
      avatar_url: null,
    },
    stats: {
      saved_tools: 12,
      saved_opportunities: 8,
      applications: 3,
      tools_used: 45,
    },
    recent_activity: [
      { type: 'tool', name: 'Break-Even Calculator', date: '2025-01-15' },
      { type: 'opportunity', name: 'Google Research Fellowship', date: '2025-01-14' },
      { type: 'tool', name: 'Profit Margin Calculator', date: '2025-01-13' },
    ],
    upcoming_deadlines: [
      { title: 'Google Research Fellowship', deadline: '2025-12-31', days: 349 },
      { title: 'MIT Entrepreneurship Bootcamp', deadline: '2025-10-15', days: 272 },
    ],
  };
}

export default async function DashboardPage() {
  const { user, stats, recent_activity, upcoming_deadlines } = await getUserData();

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user.first_name}! Here's your business overview.
          </p>
        </div>
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <Link
            href="/settings"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-accent transition-colors"
          >
            <Settings className="w-4 h-4" />
            Settings
          </Link>
          <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-accent transition-colors">
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="p-4 rounded-xl border bg-card">
          <div className="text-sm text-muted-foreground">Saved Tools</div>
          <div className="text-2xl font-bold">{stats.saved_tools}</div>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <div className="text-sm text-muted-foreground">Saved Opportunities</div>
          <div className="text-2xl font-bold">{stats.saved_opportunities}</div>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <div className="text-sm text-muted-foreground">Applications</div>
          <div className="text-2xl font-bold">{stats.applications}</div>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <div className="text-sm text-muted-foreground">Tools Used</div>
          <div className="text-2xl font-bold">{stats.tools_used}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <div className="p-6 rounded-xl border bg-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Recent Activity</h2>
              <Link href="/activity" className="text-sm text-primary hover:underline">
                View All →
              </Link>
            </div>
            <div className="space-y-4">
              {recent_activity.map((activity, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors">
                  {activity.type === 'tool' ? (
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Briefcase className="w-4 h-4 text-primary" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                      <Bookmark className="w-4 h-4 text-blue-600" />
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="text-sm font-medium">{activity.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(activity.date).toLocaleDateString()}
                    </div>
                  </div>
                  <Link
                    href={`/${activity.type === 'tool' ? 'tools' : 'opportunities'}/${activity.name.toLowerCase().replace(/ /g, '-')}`}
                    className="text-sm text-primary hover:underline"
                  >
                    View →
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Upcoming Deadlines */}
          <div className="p-6 rounded-xl border bg-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Upcoming Deadlines</h2>
              <Calendar className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="space-y-4">
              {upcoming_deadlines.map((deadline, index) => (
                <div key={index} className="p-3 rounded-lg border">
                  <div className="font-medium text-sm">{deadline.title}</div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-muted-foreground">
                      {new Date(deadline.deadline).toLocaleDateString()}
                    </span>
                    <span className="text-xs font-medium bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                      {deadline.days} days
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <Link
              href="/opportunities"
              className="inline-flex items-center gap-1 text-sm text-primary hover:underline mt-4"
            >
              Find More Opportunities
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {/* Quick Actions */}
          <div className="p-6 rounded-xl border bg-card">
            <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <Link
                href="/tools"
                className="flex items-center gap-2 p-3 rounded-lg hover:bg-accent transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Briefcase className="w-4 h-4 text-primary" />
                </div>
                <span className="text-sm">Browse Tools</span>
              </Link>
              <Link
                href="/opportunities"
                className="flex items-center gap-2 p-3 rounded-lg hover:bg-accent transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Bookmark className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-sm">Find Opportunities</span>
              </Link>
              <Link
                href="/blog"
                className="flex items-center gap-2 p-3 rounded-lg hover:bg-accent transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                </div>
                <span className="text-sm">Read Latest Articles</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}