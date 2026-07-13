import { Metadata } from 'next';
import Link from 'next/link';
import { Search, Filter, Clock, Star, Zap, Lock } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Free Business Tools - Calculators, Generators & More | LaunchDesk',
  description: 'Access 50+ free business tools including calculators, generators, analyzers, and converters to help you make better business decisions.',
};

// Mock data - In production, fetch from API
async function getTools() {
  return {
    data: [
      {
        id: '1',
        name: 'Break-Even Calculator',
        slug: 'break-even-calculator',
        description: 'Calculate your break-even point and margin of safety.',
        tool_type: 'calculator',
        icon: '📊',
        color: '#2563eb',
        estimated_time: '2 minutes',
        difficulty_level: 'beginner',
        is_premium: false,
        usage_count: 15234,
        rating: 4.8,
        category: { name: 'Finance', slug: 'finance' },
      },
      {
        id: '2',
        name: 'Profit Margin Calculator',
        slug: 'profit-margin-calculator',
        description: 'Calculate gross, operating, and net profit margins.',
        tool_type: 'calculator',
        icon: '💰',
        color: '#059669',
        estimated_time: '3 minutes',
        difficulty_level: 'beginner',
        is_premium: false,
        usage_count: 12345,
        rating: 4.7,
        category: { name: 'Finance', slug: 'finance' },
      },
      {
        id: '3',
        name: 'Business Plan Generator',
        slug: 'business-plan-generator',
        description: 'Generate a professional business plan in minutes.',
        tool_type: 'generator',
        icon: '📝',
        color: '#7c3aed',
        estimated_time: '10 minutes',
        difficulty_level: 'intermediate',
        is_premium: true,
        usage_count: 8765,
        rating: 4.9,
        category: { name: 'Business', slug: 'business' },
      },
      {
        id: '4',
        name: 'SWOT Analysis Tool',
        slug: 'swot-analysis-tool',
        description: 'Analyze your business strengths, weaknesses, opportunities, and threats.',
        tool_type: 'analyzer',
        icon: '🔍',
        color: '#dc2626',
        estimated_time: '5 minutes',
        difficulty_level: 'beginner',
        is_premium: false,
        usage_count: 6543,
        rating: 4.6,
        category: { name: 'Business', slug: 'business' },
      },
      {
        id: '5',
        name: 'Cash Flow Forecast',
        slug: 'cash-flow-forecast',
        description: 'Project your business cash flow for the next 12 months.',
        tool_type: 'calculator',
        icon: '💵',
        color: '#0891b2',
        estimated_time: '8 minutes',
        difficulty_level: 'intermediate',
        is_premium: true,
        usage_count: 5432,
        rating: 4.8,
        category: { name: 'Finance', slug: 'finance' },
      },
      {
        id: '6',
        name: 'Marketing Plan Generator',
        slug: 'marketing-plan-generator',
        description: 'Create a comprehensive marketing plan for your business.',
        tool_type: 'generator',
        icon: '📈',
        color: '#f59e0b',
        estimated_time: '12 minutes',
        difficulty_level: 'intermediate',
        is_premium: false,
        usage_count: 4321,
        rating: 4.5,
        category: { name: 'Marketing', slug: 'marketing' },
      },
    ],
    total: 6,
    page: 1,
    limit: 10,
  };
}

export default async function ToolsPage() {
  const { data: tools, total } = await getTools();

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Business Tools</h1>
        <p className="text-muted-foreground">
          Free calculators, generators, and analyzers to help you make better business decisions.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search tools..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="flex gap-2">
          <select className="px-4 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary">
            <option value="">All Categories</option>
            <option value="finance">Finance</option>
            <option value="business">Business</option>
            <option value="marketing">Marketing</option>
          </select>
          <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-accent transition-colors">
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-sm text-muted-foreground mb-4">
        Showing {tools.length} of {total} tools
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tools.map((tool: any) => (
          <Link
            key={tool.id}
            href={`/tools/${tool.slug}`}
            className="group block p-6 rounded-xl border bg-card hover:shadow-lg transition-all hover:-translate-y-1"
          >
            {/* Icon & Badge */}
            <div className="flex items-start justify-between mb-3">
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                style={{ backgroundColor: `${tool.color}15` }}
              >
                {tool.icon || '🔧'}
              </div>
              {tool.is_premium && (
                <span className="flex items-center gap-1 text-xs font-medium bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                  <Lock className="w-3 h-3" />
                  Premium
                </span>
              )}
            </div>

            {/* Title & Description */}
            <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">
              {tool.name}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {tool.description}
            </p>

            {/* Meta Info */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {tool.estimated_time || '2 min'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                {tool.rating || 4.5}
              </span>
              <span className="inline-flex items-center gap-1">
                <Zap className="w-3 h-3" />
                {tool.usage_count.toLocaleString()} uses
              </span>
            </div>

            {/* Category Tag */}
            <div className="mt-3">
              <span className="text-xs bg-muted px-2 py-1 rounded">
                {tool.category.name}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Empty State */}
      {tools.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No tools found.</p>
        </div>
      )}

      {/* Pagination */}
      {total > 10 && (
        <div className="flex justify-center gap-2 mt-8">
          <button className="px-4 py-2 rounded-lg border hover:bg-accent transition-colors disabled:opacity-50">
            Previous
          </button>
          <button className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            1
          </button>
          <button className="px-4 py-2 rounded-lg border hover:bg-accent transition-colors">
            2
          </button>
          <button className="px-4 py-2 rounded-lg border hover:bg-accent transition-colors">
            3
          </button>
          <button className="px-4 py-2 rounded-lg border hover:bg-accent transition-colors">
            Next
          </button>
        </div>
      )}
    </div>
  );
}