import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Clock, Star, Zap, Lock, Users, Download, Share2, Bookmark } from 'lucide-react';

interface ToolPageProps {
  params: {
    slug: string;
  };
}

// Mock data - In production, fetch from API
async function getTool(slug: string) {
  const tools: Record<string, any> = {
    'break-even-calculator': {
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
      rating_count: 342,
      category: { name: 'Finance', slug: 'finance' },
      input_schema: {
        type: 'object',
        properties: {
          fixed_costs: { 
            type: 'number', 
            description: 'Total fixed costs (rent, salaries, etc.)',
            placeholder: '10000',
          },
          variable_cost_per_unit: { 
            type: 'number', 
            description: 'Variable cost per unit produced',
            placeholder: '50',
          },
          price_per_unit: { 
            type: 'number', 
            description: 'Selling price per unit',
            placeholder: '100',
          },
        },
        required: ['fixed_costs', 'variable_cost_per_unit', 'price_per_unit'],
      },
      guide_content: 'The break-even point is the point at which total revenue equals total costs. This calculator helps you determine how many units you need to sell to cover your costs.',
      faqs: [
        { 
          question: 'What is the break-even point?', 
          answer: 'The break-even point is when your total revenue equals your total costs. At this point, you are neither making a profit nor a loss.' 
        },
        { 
          question: 'How is break-even calculated?', 
          answer: 'Break-even units = Fixed Costs ÷ (Price per unit - Variable cost per unit)' 
        },
      ],
      examples: [
        {
          title: 'Example: Small Bakery',
          inputs: { fixed_costs: 5000, variable_cost_per_unit: 2.5, price_per_unit: 5 },
          outputs: { 
            break_even_units: 2000,
            break_even_revenue: 10000,
            margin_of_safety: 0.2,
          },
        },
      ],
    },
    'profit-margin-calculator': {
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
      rating_count: 289,
      category: { name: 'Finance', slug: 'finance' },
      input_schema: {
        type: 'object',
        properties: {
          revenue: { type: 'number', description: 'Total revenue', placeholder: '100000' },
          cost_of_goods: { type: 'number', description: 'Cost of goods sold', placeholder: '40000' },
          operating_expenses: { type: 'number', description: 'Operating expenses', placeholder: '20000' },
        },
        required: ['revenue', 'cost_of_goods'],
      },
    },
  };

  return tools[slug] || null;
}

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const tool = await getTool(params.slug);
  
  if (!tool) {
    return {
      title: 'Tool Not Found',
    };
  }

  return {
    title: tool.seo_title || `${tool.name} | LaunchDesk`,
    description: tool.meta_description || tool.description,
    openGraph: {
      title: tool.name,
      description: tool.description,
      url: `https://launchdesk.online/tools/${tool.slug}`,
    },
  };
}

export default async function ToolPage({ params }: ToolPageProps) {
  const tool = await getTool(params.slug);

  if (!tool) {
    notFound();
  }

  // Generate input fields from schema
  const renderInputFields = () => {
    if (!tool.input_schema?.properties) return null;

    return Object.entries(tool.input_schema.properties).map(([key, field]: [string, any]) => (
      <div key={key} className="space-y-2">
        <label className="block text-sm font-medium">
          {field.description || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
          {tool.input_schema.required?.includes(key) && (
            <span className="text-red-500 ml-1">*</span>
          )}
        </label>
        <input
          type="number"
          step="any"
          placeholder={field.placeholder || `Enter ${key.replace(/_/g, ' ')}`}
          className="w-full px-4 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
    ));
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Back Button */}
      <Link
        href="/tools"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Tools
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl"
            style={{ backgroundColor: `${tool.color}15` }}
          >
            {tool.icon || '🔧'}
          </div>
          <div>
            <h1 className="text-3xl font-bold">{tool.name}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mt-1">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {tool.estimated_time || '2 min'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                {tool.rating} ({tool.rating_count} reviews)
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="w-4 h-4" />
                {tool.usage_count.toLocaleString()} uses
              </span>
              {tool.is_premium && (
                <span className="inline-flex items-center gap-1 text-yellow-600 bg-yellow-100 px-2 py-1 rounded">
                  <Lock className="w-3 h-3" />
                  Premium
                </span>
              )}
            </div>
          </div>
        </div>
        <p className="text-lg text-muted-foreground">{tool.description}</p>
      </div>

      {/* Tool Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Tool Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Input Form */}
          <div className="p-6 rounded-xl border bg-card">
            <h2 className="text-lg font-semibold mb-4">Calculate</h2>
            <form className="space-y-4">
              {renderInputFields()}
              <button
                type="submit"
                className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
              >
                Calculate →
              </button>
            </form>
          </div>

          {/* Results (Mock - would be dynamic) */}
          <div className="p-6 rounded-xl border bg-card">
            <h2 className="text-lg font-semibold mb-4">Results</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-primary/5">
                <div className="text-sm text-muted-foreground">Break-Even Units</div>
                <div className="text-2xl font-bold text-primary">2,000</div>
              </div>
              <div className="p-4 rounded-lg bg-primary/5">
                <div className="text-sm text-muted-foreground">Break-Even Revenue</div>
                <div className="text-2xl font-bold text-primary">$10,000</div>
              </div>
              <div className="p-4 rounded-lg bg-primary/5 col-span-2">
                <div className="text-sm text-muted-foreground">Margin of Safety</div>
                <div className="text-2xl font-bold text-green-600">20%</div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Actions */}
          <div className="p-6 rounded-xl border bg-card">
            <h3 className="font-semibold mb-3">Actions</h3>
            <div className="space-y-2">
              <button className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border hover:bg-accent transition-colors">
                <Download className="w-4 h-4" />
                Export Results
              </button>
              <button className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border hover:bg-accent transition-colors">
                <Bookmark className="w-4 h-4" />
                Save Tool
              </button>
              <button className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border hover:bg-accent transition-colors">
                <Share2 className="w-4 h-4" />
                Share
              </button>
            </div>
          </div>

          {/* Guide */}
          {tool.guide_content && (
            <div className="p-6 rounded-xl border bg-card">
              <h3 className="font-semibold mb-2">Guide</h3>
              <p className="text-sm text-muted-foreground">{tool.guide_content}</p>
            </div>
          )}

          {/* FAQs */}
          {tool.faqs && tool.faqs.length > 0 && (
            <div className="p-6 rounded-xl border bg-card">
              <h3 className="font-semibold mb-3">FAQs</h3>
              <div className="space-y-4">
                {tool.faqs.map((faq: any, index: number) => (
                  <div key={index}>
                    <h4 className="text-sm font-medium">{faq.question}</h4>
                    <p className="text-sm text-muted-foreground">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Tools */}
      <div className="mt-8 p-6 rounded-xl border bg-card">
        <h3 className="font-semibold mb-4">Related Tools</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/tools/profit-margin-calculator"
            className="p-4 rounded-lg border hover:bg-accent transition-colors"
          >
            <div className="font-medium">Profit Margin Calculator</div>
            <div className="text-sm text-muted-foreground">Calculate your profit margins</div>
          </Link>
          <Link
            href="/tools/cash-flow-forecast"
            className="p-4 rounded-lg border hover:bg-accent transition-colors"
          >
            <div className="font-medium">Cash Flow Forecast</div>
            <div className="text-sm text-muted-foreground">Project future cash flow</div>
          </Link>
          <Link
            href="/tools/business-plan-generator"
            className="p-4 rounded-lg border hover:bg-accent transition-colors"
          >
            <div className="font-medium">Business Plan Generator</div>
            <div className="text-sm text-muted-foreground">Create a professional business plan</div>
          </Link>
        </div>
      </div>
    </div>
  );
}