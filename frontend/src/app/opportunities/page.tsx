import { Metadata } from 'next';
import Link from 'next/link';
import { Clock, MapPin, DollarSign, Building2, Search, Filter } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Opportunities - Grants, Scholarships, Jobs & More | LaunchDesk',
  description: 'Discover verified opportunities including grants, scholarships, fellowships, internships, jobs, and competitions.',
};

// This would be server-side rendered with data from the API
async function getOpportunities() {
  // In production, fetch from API
  // const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/opportunities`);
  // return res.json();
  
  // Mock data for now
  return {
    data: [
      {
        id: '1',
        title: 'Google Research Fellowship 2025',
        slug: 'google-research-fellowship-2025',
        organization: { name: 'Google Research', slug: 'google-research' },
        country: 'USA',
        deadline: '2025-12-31',
        funding_amount: 100000,
        currency: 'USD',
        opportunity_type: 'Fellowship',
        summary: 'Fully funded research fellowship for early-career researchers in AI and Machine Learning.',
      },
      {
        id: '2',
        title: 'MIT Entrepreneurship Bootcamp',
        slug: 'mit-entrepreneurship-bootcamp',
        organization: { name: 'MIT', slug: 'mit' },
        country: 'USA',
        deadline: '2025-10-15',
        funding_amount: 0,
        currency: 'USD',
        opportunity_type: 'Training',
        summary: 'Intensive entrepreneurship program for early-stage founders.',
      },
    ],
    total: 2,
    page: 1,
    limit: 10,
  };
}

export default async function OpportunitiesPage() {
  const { data: opportunities, total } = await getOpportunities();

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Opportunities</h1>
        <p className="text-muted-foreground">
          Discover verified grants, scholarships, fellowships, jobs, and competitions from around the world.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search opportunities..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-accent transition-colors">
          <Filter className="w-4 h-4" />
          Filters
        </button>
      </div>

      {/* Results Count */}
      <div className="text-sm text-muted-foreground mb-4">
        Showing {opportunities.length} of {total} opportunities
      </div>

      {/* Opportunities Grid */}
      <div className="grid grid-cols-1 gap-6">
        {opportunities.map((opportunity: any) => (
          <Link
            key={opportunity.id}
            href={`/opportunities/${opportunity.slug}`}
            className="block p-6 rounded-xl border bg-card hover:shadow-lg transition-shadow"
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-1 rounded">
                    {opportunity.opportunity_type}
                  </span>
                  {opportunity.is_featured && (
                    <span className="text-xs font-medium bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                      Featured
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-semibold hover:text-primary transition-colors">
                  {opportunity.title}
                </h2>
                <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Building2 className="w-3 h-3" />
                    {opportunity.organization.name}
                  </span>
                  {opportunity.country && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {opportunity.country}
                    </span>
                  )}
                  {opportunity.deadline && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Deadline: {new Date(opportunity.deadline).toLocaleDateString()}
                    </span>
                  )}
                  {opportunity.funding_amount > 0 && (
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-3 h-3" />
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: opportunity.currency || 'USD',
                        maximumFractionDigits: 0,
                      }).format(opportunity.funding_amount)}
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                  {opportunity.summary}
                </p>
              </div>
              <div className="flex-shrink-0">
                <span className="inline-flex items-center text-sm font-medium text-primary">
                  View Details →
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Empty State */}
      {opportunities.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No opportunities found.</p>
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