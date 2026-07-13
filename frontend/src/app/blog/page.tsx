import { Metadata } from 'next';
import Link from 'next/link';
import { Calendar, Clock, User, Tag, Search, Filter, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Blog - Business Guides & Insights | LaunchDesk',
  description: 'Read practical business guides, entrepreneurship tips, and actionable insights to help you build and grow your business.',
};

// Mock data - In production, fetch from API
async function getArticles() {
  return {
    data: [
      {
        id: '1',
        title: 'How to Start a Business in 2025: A Complete Guide',
        slug: 'how-to-start-a-business-in-2025',
        excerpt: 'Learn everything you need to know about starting a business in 2025, from idea validation to launch.',
        featured_image: null,
        category: { name: 'Business', slug: 'business' },
        author: { first_name: 'John', last_name: 'Doe' },
        reading_time: 8,
        published_at: '2025-01-15T10:00:00Z',
        views: 1250,
        likes: 89,
        tags: [{ name: 'Startup', slug: 'startup' }, { name: 'Entrepreneurship', slug: 'entrepreneurship' }],
      },
      {
        id: '2',
        title: '10 Essential Financial Metrics Every Business Owner Should Track',
        slug: 'essential-financial-metrics',
        excerpt: 'Understanding key financial metrics is crucial for business success. Here are the 10 most important ones.',
        featured_image: null,
        category: { name: 'Finance', slug: 'finance' },
        author: { first_name: 'Jane', last_name: 'Smith' },
        reading_time: 6,
        published_at: '2025-01-12T10:00:00Z',
        views: 890,
        likes: 67,
        tags: [{ name: 'Finance', slug: 'finance' }, { name: 'Business', slug: 'business' }],
      },
      {
        id: '3',
        title: 'The Ultimate Guide to Marketing Your Startup on a Budget',
        slug: 'marketing-startup-on-budget',
        excerpt: 'Learn cost-effective marketing strategies to grow your startup without breaking the bank.',
        featured_image: null,
        category: { name: 'Marketing', slug: 'marketing' },
        author: { first_name: 'Mike', last_name: 'Johnson' },
        reading_time: 7,
        published_at: '2025-01-10T10:00:00Z',
        views: 760,
        likes: 54,
        tags: [{ name: 'Marketing', slug: 'marketing' }, { name: 'Startup', slug: 'startup' }],
      },
    ],
    total: 3,
    page: 1,
    limit: 10,
  };
}

export default async function BlogPage() {
  const { data: articles, total } = await getArticles();

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Blog</h1>
        <p className="text-muted-foreground">
          Practical business guides, entrepreneurship tips, and actionable insights.
        </p>
      </div>

      {/* Search */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search articles..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <select className="px-4 py-2 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary">
          <option value="">All Categories</option>
          <option value="business">Business</option>
          <option value="finance">Finance</option>
          <option value="marketing">Marketing</option>
          <option value="leadership">Leadership</option>
        </select>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 gap-8">
        {articles.map((article: any) => (
          <Link
            key={article.id}
            href={`/blog/${article.slug}`}
            className="group block p-6 rounded-xl border bg-card hover:shadow-lg transition-all"
          >
            <div className="flex flex-col md:flex-row gap-6">
              {/* Featured Image (placeholder) */}
              <div className="md:w-48 h-48 md:h-auto rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                <span className="text-4xl opacity-20">📄</span>
              </div>

              {/* Content */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-1 rounded">
                    {article.category.name}
                  </span>
                  {article.tags?.slice(0, 2).map((tag: any) => (
                    <span key={tag.id} className="text-xs bg-muted px-2 py-1 rounded">
                      #{tag.name}
                    </span>
                  ))}
                </div>

                <h2 className="text-xl font-semibold group-hover:text-primary transition-colors mb-2">
                  {article.title}
                </h2>

                <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                  {article.excerpt}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {article.author.first_name} {article.author.last_name}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(article.published_at).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {article.reading_time} min read
                  </span>
                  <span className="flex items-center gap-1">
                    👁️ {article.views.toLocaleString()}
                  </span>
                </div>

                <div className="mt-3 inline-flex items-center text-sm text-primary font-medium">
                  Read Article
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Empty State */}
      {articles.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No articles found.</p>
        </div>
      )}

      {/* Pagination */}
      {total > 10 && (
        <div className="flex justify-center gap-2 mt-8">
          <button className="px-4 py-2 rounded-lg border hover:bg-accent transition-colors">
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