import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Clock, MapPin, DollarSign, Building2, Globe, Calendar, ArrowLeft } from 'lucide-react';

interface OpportunityPageProps {
  params: {
    slug: string;
  };
}

// This would fetch data from the API
async function getOpportunity(slug: string) {
  // In production: const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/opportunities/slug/${slug}`);
  // return res.json();
  
  // Mock data for now
  if (slug === 'google-research-fellowship-2025') {
    return {
      id: '1',
      title: 'Google Research Fellowship 2025',
      slug: 'google-research-fellowship-2025',
      opportunity_type: 'Fellowship',
      organization: {
        name: 'Google Research',
        slug: 'google-research',
        website: 'https://research.google',
        description: 'Google Research is dedicated to advancing the state of the art in computer science.',
        logo_url: null,
      },
      country: 'USA',
      region: 'North America',
      is_remote: true,
      is_hybrid: false,
      funding_amount: 100000,
      currency: 'USD',
      funding_type: 'Full Scholarship',
      deadline: '2025-12-31',
      start_date: '2025-09-01',
      end_date: '2026-08-31',
      duration: '12 months',
      summary: 'Fully funded research fellowship for early-career researchers in AI and Machine Learning.',
      description: 'The Google Research Fellowship provides exceptional early-career researchers with the opportunity to work alongside Google researchers on cutting-edge problems in machine learning and AI. Fellows will have access to Google\'s computational resources and will be part of a vibrant research community.',
      benefits: 'Full tuition coverage, monthly stipend, research support, travel grants, and access to Google\'s research infrastructure.',
      eligibility: 'Open to PhD graduates with less than 5 years of post-PhD experience. Strong publication record required.',
      requirements: 'CV, research proposal (max 5 pages), 3 reference letters, and a personal statement.',
      selection_criteria: 'Based on research impact, proposal quality, and alignment with Google\'s research priorities.',
      application_process: '1. Submit online application with required documents. 2. Initial screening. 3. Interview with Google researchers. 4. Final selection.',
      official_url: 'https://research.google/fellowship',
      application_url: 'https://apply.research.google/fellowship',
      application_fee: 0,
      is_verified: true,
      is_featured: true,
      views: 1250,
      saves: 89,
      applications: 45,
      published_at: '2025-01-15T10:00:00Z',
    };
  }
  return null;
}

export async function generateMetadata({ params }: OpportunityPageProps): Promise<Metadata> {
  const opportunity = await getOpportunity(params.slug);
  
  if (!opportunity) {
    return {
      title: 'Opportunity Not Found',
    };
  }

  return {
    title: `${opportunity.title} | LaunchDesk`,
    description: opportunity.summary,
    openGraph: {
      title: opportunity.title,
      description: opportunity.summary,
      url: `https://launchdesk.online/opportunities/${opportunity.slug}`,
    },
  };
}

export default async function OpportunityPage({ params }: OpportunityPageProps) {
  const opportunity = await getOpportunity(params.slug);

  if (!opportunity) {
    notFound();
  }

  const isDeadlineSoon = opportunity.deadline && 
    new Date(opportunity.deadline) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Back Button */}
      <Link
        href="/opportunities"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Opportunities
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span className="text-sm font-medium bg-primary/10 text-primary px-3 py-1 rounded">
            {opportunity.opportunity_type}
          </span>
          {opportunity.is_featured && (
            <span className="text-sm font-medium bg-yellow-100 text-yellow-800 px-3 py-1 rounded">
              ⭐ Featured
            </span>
          )}
          {opportunity.is_verified && (
            <span className="text-sm font-medium bg-green-100 text-green-800 px-3 py-1 rounded">
              ✓ Verified
            </span>
          )}
          {isDeadlineSoon && (
            <span className="text-sm font-medium bg-red-100 text-red-800 px-3 py-1 rounded animate-pulse">
              🔥 Closing Soon
            </span>
          )}
        </div>

        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          {opportunity.title}
        </h1>

        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Building2 className="w-4 h-4" />
            {opportunity.organization.name}
          </span>
          {opportunity.country && (
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {opportunity.country}
              {opportunity.region && ` (${opportunity.region})`}
            </span>
          )}
          {opportunity.deadline && (
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              Deadline: {new Date(opportunity.deadline).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          )}
          {opportunity.funding_amount > 0 && (
            <span className="flex items-center gap-1 font-medium text-primary">
              <DollarSign className="w-4 h-4" />
              {new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: opportunity.currency || 'USD',
                maximumFractionDigits: 0,
              }).format(opportunity.funding_amount)}
            </span>
          )}
          {opportunity.is_remote && (
            <span className="flex items-center gap-1">
              🌐 Remote
            </span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 p-4 rounded-xl bg-muted/30">
        <div className="text-center">
          <div className="text-2xl font-bold">{opportunity.views}</div>
          <div className="text-xs text-muted-foreground">Views</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold">{opportunity.saves}</div>
          <div className="text-xs text-muted-foreground">Saves</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold">{opportunity.applications}</div>
          <div className="text-xs text-muted-foreground">Applications</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold">
            {opportunity.duration || 'N/A'}
          </div>
          <div className="text-xs text-muted-foreground">Duration</div>
        </div>
      </div>

      {/* Main Content */}
      <div className="prose prose-lg max-w-none mb-8">
        <h2>Summary</h2>
        <p>{opportunity.summary}</p>

        {opportunity.description && (
          <>
            <h2>Description</h2>
            <p>{opportunity.description}</p>
          </>
        )}

        {opportunity.benefits && (
          <>
            <h2>Benefits</h2>
            <p>{opportunity.benefits}</p>
          </>
        )}

        {opportunity.eligibility && (
          <>
            <h2>Eligibility</h2>
            <p>{opportunity.eligibility}</p>
          </>
        )}

        {opportunity.requirements && (
          <>
            <h2>Requirements</h2>
            <p>{opportunity.requirements}</p>
          </>
        )}

        {opportunity.selection_criteria && (
          <>
            <h2>Selection Criteria</h2>
            <p>{opportunity.selection_criteria}</p>
          </>
        )}

        {opportunity.application_process && (
          <>
            <h2>Application Process</h2>
            <p>{opportunity.application_process}</p>
          </>
        )}

        {opportunity.application_fee !== undefined && opportunity.application_fee > 0 && (
          <p className="text-sm text-muted-foreground">
            Application Fee: {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: opportunity.currency || 'USD',
            }).format(opportunity.application_fee)}
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t">
        {opportunity.application_url && (
          <Link
            href={opportunity.application_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            Apply Now
          </Link>
        )}
        {opportunity.official_url && (
          <Link
            href={opportunity.official_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center px-6 py-3 border rounded-lg font-medium hover:bg-accent transition-colors"
          >
            <Globe className="w-4 h-4 mr-2" />
            Official Website
          </Link>
        )}
        <button className="inline-flex items-center justify-center px-6 py-3 border rounded-lg font-medium hover:bg-accent transition-colors">
          💾 Save
        </button>
        <button className="inline-flex items-center justify-center px-6 py-3 border rounded-lg font-medium hover:bg-accent transition-colors">
          📤 Share
        </button>
      </div>

      {/* Organization Info */}
      {opportunity.organization && (
        <div className="mt-8 p-6 rounded-xl border bg-card">
          <h3 className="font-semibold mb-2">About {opportunity.organization.name}</h3>
          {opportunity.organization.description && (
            <p className="text-sm text-muted-foreground mb-3">
              {opportunity.organization.description}
            </p>
          )}
          {opportunity.organization.website && (
            <Link
              href={opportunity.organization.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline"
            >
              Visit Website →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}