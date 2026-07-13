import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Calculator, Briefcase, BookOpen, Zap } from 'lucide-react';

export const metadata: Metadata = {
  title: 'LaunchDesk - Everything a Business Needs. One Platform. Free Forever.',
  description: 'Free business tools, calculators, opportunities, grants, scholarships, and resources for entrepreneurs.',
};

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-background py-20 md:py-32">
        <div className="container mx-auto px-4">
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
              Access 50+ free business tools, discover funding opportunities, learn from practical guides, and grow your venture - all in one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/tools"
                className="inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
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
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Everything You Need to Succeed
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            <div className="p-6 rounded-xl border bg-card hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <Calculator className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Smart Tools</h3>
              <p className="text-sm text-muted-foreground">
                Calculators, generators, and analyzers to make better business decisions.
              </p>
            </div>
            <div className="p-6 rounded-xl border bg-card hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <Briefcase className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Opportunities</h3>
              <p className="text-sm text-muted-foreground">
                Discover grants, scholarships, fellowships, jobs, and competitions.
              </p>
            </div>
            <div className="p-6 rounded-xl border bg-card hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Knowledge Hub</h3>
              <p className="text-sm text-muted-foreground">
                Learn from practical guides, templates, and actionable insights.
              </p>
            </div>
            <div className="p-6 rounded-xl border bg-card hover:shadow-lg transition-shadow">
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

      {/* Featured Tools */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">Popular Tools</h2>
            <Link
              href="/tools"
              className="text-primary hover:underline flex items-center gap-1"
            >
              View All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl border bg-card hover:shadow-lg transition-all">
              <h3 className="font-semibold mb-2">Break-Even Calculator</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Calculate your break-even point and margin of safety.
              </p>
              <Link
                href="/tools/break-even-calculator"
                className="text-primary hover:underline text-sm font-medium"
              >
                Use Tool →
              </Link>
            </div>
            <div className="p-6 rounded-xl border bg-card hover:shadow-lg transition-all">
              <h3 className="font-semibold mb-2">Profit Margin Calculator</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Calculate gross, operating, and net profit margins.
              </p>
              <Link
                href="/tools/profit-margin-calculator"
                className="text-primary hover:underline text-sm font-medium"
              >
                Use Tool →
              </Link>
            </div>
            <div className="p-6 rounded-xl border bg-card hover:shadow-lg transition-all">
              <h3 className="font-semibold mb-2">Business Plan Generator</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Generate a professional business plan in minutes.
              </p>
              <Link
                href="/tools/business-plan-generator"
                className="text-primary hover:underline text-sm font-medium"
              >
                Use Tool →
              </Link>
            </div>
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
          <Link
            href="/signup"
            className="inline-flex items-center justify-center px-8 py-3 bg-white text-primary rounded-lg font-medium hover:bg-opacity-90 transition-colors"
          >
            Get Started Free
            <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}