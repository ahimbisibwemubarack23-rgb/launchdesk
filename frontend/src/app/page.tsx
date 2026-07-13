import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Calculator, Briefcase, BookOpen, Zap, Star, Clock, Users } from 'lucide-react';

export const metadata: Metadata = {
  title: 'LaunchDesk - Everything a Business Needs. One Platform. Free Forever.',
  description: 'Free business tools, calculators, opportunities, grants, scholarships, and resources for entrepreneurs.',
  keywords: 'business tools, entrepreneurs, startup, grants, scholarships, business calculators, funding',
  openGraph: {
    title: 'LaunchDesk - Business Tools & Opportunities',
    description: 'Everything a Business Needs. One Platform. Free Forever.',
    url: 'https://launchdesk.online',
    siteName: 'LaunchDesk',
    images: [{ url: 'https://launchdesk.online/og-image.png', width: 1200, height: 630 }],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LaunchDesk - Business Tools & Opportunities',
    description: 'Everything a Business Needs. One Platform. Free Forever.',
    images: ['https://launchdesk.online/og-image.png'],
  },
};

// This would fetch from API in production
async function getTools() {
  return [
    {
      id: '1',
      name: 'Break-Even Calculator',
      slug: 'break-even-calculator',
      description: 'Calculate your break-even point and margin of safety.',
      icon: '📊',
      category: 'Finance',
      usage_count: 15234,
      rating: 4.8,
    },
    {
      id: '2',
      name: 'Profit Margin Calculator',
      slug: 'profit-margin-calculator',
      description: 'Calculate gross, operating, and net profit margins.',
      icon: '💰',
      category: 'Finance',
      usage_count: 12345,
      rating: 4.7,
    },
    {
      id: '3',
      name: 'Business Plan Generator',
      slug: 'business-plan-generator',
      description: 'Generate a professional business plan in minutes.',
      icon: '📝',
      category: 'Business',
      usage_count: 8765,
      rating: 4.9,
    },
  ];
}

async function getOpportunities() {
  return [
    {
      id: '1',
      title: 'Google Research Fellowship 2025',
      slug: 'google-research-fellowship-2025',
      organization: 'Google Research',
      deadline: '2025-12-31',
      type: 'Fellowship',
      funding: '$100,000',
    },
    {
      id: '2',
      title: 'MIT Entrepreneurship Bootcamp',
      slug: 'mit-entrepreneurship-bootcamp',
      organization: 'MIT',
      deadline: '2025-10-15',
      type: 'Training',
      funding: 'Free',
    },
    {
      id: '3',
      title: 'UNDP Innovation Challenge',
      slug: 'undp-innovation-challenge',
      organization: 'UNDP',
      deadline: '2025-09-30',
      type: 'Competition',
      funding: '$50,000',
    },
  ];
}

export default async function HomePage() {
  const tools = await getTools();
  const opportunities = await getOpportunities();

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-background py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/10 bg-[size:60px_60px] opacity-10" />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Zap className="w-4 h-4" />
              Everything a Business Needs. One Platform.
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Build Your Business
              <span className="text-primary block md:inline"> Faster & Smarter</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Access 50+ free business tools, discover funding opportunities, learn from practical guides, 
              and grow your venture - all in one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/tools"
                className="inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
              >
                Explore Tools
                <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
              <Link
                href="/opportunities"
                className="inline-flex items-center justify-center px-6 py-3 border border-input rounded-lg font-medium hover:bg-accent transition-colors"
              >
                Find Opportunities
              </Link>
            </div>
            
            {/* Trust indicators */}
            <div className="flex flex-wrap justify-center gap-6 mt-8 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">✅ Free Forever</span>
              <span className="flex items-center gap-1">🌍 Global Opportunities</span>
              <span className="flex items-center gap-1">⚡ AI-Powered</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Everything You Need to Succeed
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            LaunchDesk combines tools, knowledge, and opportunities in one seamless platform.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            <div className="p-6 rounded-xl border bg-card hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <Calculator className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Smart Tools</h3>
              <p className="text-sm text-muted-foreground">
                Calculators, generators, and analyzers to make better business decisions.
              </p>
            </div>
            <div className="p-6 rounded-xl border bg-card hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <Briefcase className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Opportunities</h3>
              <p className="text-sm text-muted-foreground">
                Discover grants, scholarships, fellowships, jobs, and competitions.
              </p>
            </div>
            <div className="p-6 rounded-xl border bg-card hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Knowledge Hub</h3>
              <p className="text-sm text-muted-foreground">
                Learn from practical guides, templates, and actionable insights.
              </p>
            </div>
            <div className="p-6 rounded-xl border bg-card hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Free Forever</h3>
              <p className="text-sm text-muted-foreground">
                95% of tools are completely free. No credit card required.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Tools */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-2xl font-bold">Popular Tools</h2>
              <p className="text-muted-foreground text-sm">Most used tools by entrepreneurs</p>
            </div>
            <Link href="/tools" className="text-primary hover:underline flex items-center gap-1">
              View All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tools.map((tool) => (
              <Link
                key={tool.id}
                href={`/tools/${tool.slug}`}
                className="group p-6 rounded-xl border bg-card hover:shadow-lg transition-all hover:-translate-y-1"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">{tool.icon}</span>
                  <h3 className="font-semibold group-hover:text-primary transition-colors">
                    {tool.name}
                  </h3>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{tool.description}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {tool.usage_count.toLocaleString()} uses
                  </span>
                  <span className="flex items-center gap-1">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    {tool.rating}
                  </span>
                  <span className="text-xs bg-muted px-2 py-1 rounded">{tool.category}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Opportunities */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-2xl font-bold">Featured Opportunities</h2>
              <p className="text-muted-foreground text-sm">Curated grants, fellowships, and funding</p>
            </div>
            <Link href="/opportunities" className="text-primary hover:underline flex items-center gap-1">
              View All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {opportunities.map((opp) => (
              <Link
                key={opp.id}
                href={`/opportunities/${opp.slug}`}
                className="group p-6 rounded-xl border bg-card hover:shadow-lg transition-all hover:-translate-y-1"
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-1 rounded">
                    {opp.type}
                  </span>
                  <span className="text-xs font-medium bg-green-100 text-green-800 px-2 py-1 rounded">
                    {opp.funding}
                  </span>
                </div>
                <h3 className="font-semibold group-hover:text-primary transition-colors mb-1">
                  {opp.title}
                </h3>
                <p className="text-sm text-muted-foreground">{opp.organization}</p>
                <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  Deadline: {new Date(opp.deadline).toLocaleDateString()}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Build Something Great?
          </h2>
          <p className="text-lg opacity-90 max-w-2xl mx-auto mb-8">
            Join thousands of entrepreneurs using LaunchDesk to start, grow, and scale their businesses.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="inline-flex items-center justify-center px-8 py-3 bg-white text-primary rounded-lg font-medium hover:bg-opacity-90 transition-colors shadow-lg"
            >
              Get Started Free
              <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center justify-center px-8 py-3 border border-white/30 rounded-lg font-medium hover:bg-white/10 transition-colors"
            >
              Explore Tools
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}