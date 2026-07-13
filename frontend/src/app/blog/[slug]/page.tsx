import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Calendar, Clock, User, Tag, ArrowLeft, Heart, Share2, Bookmark } from 'lucide-react';

interface BlogPageProps {
  params: {
    slug: string;
  };
}

// Mock data - In production, fetch from API
async function getArticle(slug: string) {
  const articles: Record<string, any> = {
    'how-to-start-a-business-in-2025': {
      id: '1',
      title: 'How to Start a Business in 2025: A Complete Guide',
      slug: 'how-to-start-a-business-in-2025',
      excerpt: 'Learn everything you need to know about starting a business in 2025, from idea validation to launch.',
      content: `
        <h2>Introduction</h2>
        <p>Starting a business in 2025 is both exciting and challenging. With the rapid pace of technological change, evolving consumer behaviors, and a global economy, entrepreneurs need to be strategic and adaptable.</p>
        
        <h2>Step 1: Validate Your Idea</h2>
        <p>Before you invest time and money, validate your business idea. Talk to potential customers, research the market, and test your product or service with a small group.</p>
        
        <h2>Step 2: Create a Business Plan</h2>
        <p>A solid business plan serves as your roadmap. It should outline your business goals, target market, competitive analysis, marketing strategy, and financial projections.</p>
        
        <h2>Step 3: Secure Funding</h2>
        <p>Explore funding options including bootstrapping, loans, grants, angel investors, and venture capital. Choose the option that aligns with your business goals.</p>
        
        <h2>Step 4: Register Your Business</h2>
        <p>Choose a business structure, register your business name, obtain necessary licenses and permits, and set up tax accounts.</p>
        
        <h2>Step 5: Build Your Brand</h2>
        <p>Develop a strong brand identity including a logo, website, and social media presence. Your brand should reflect your values and resonate with your target audience.</p>
        
        <h2>Step 6: Launch and Iterate</h2>
        <p>Launch your business, gather feedback, and continuously improve. The first version doesn't have to be perfect - it just needs to be good enough to start.</p>
        
        <h2>Conclusion</h2>
        <p>Starting a business is a journey, not a destination. Stay focused, remain adaptable, and never stop learning. With the right preparation and mindset, you can build a successful business in 2025.</p>
      `,
      featured_image: null,
      category: { name: 'Business', slug: 'business' },
      author: { first_name: 'John', last_name: 'Doe', bio: 'Serial entrepreneur and business coach' },
      reading_time: 8,
      published_at: '2025-01-15T10:00:00Z',
      views: 1250,
      likes: 89,
      shares: 45,
      tags: [
        { name: 'Startup', slug: 'startup' },
        { name: 'Entrepreneurship', slug: 'entrepreneurship' },
        { name: 'Business', slug: 'business' },
      ],
    },
    // Add more articles as needed
  };

  return articles[slug] || null;
}

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const article = await getArticle(params.slug);
  
  if (!article) {
    return {
      title: 'Article Not Found',
    };
  }

  return {
    title: article.seo_title || `${article.title} | LaunchDesk Blog`,
    description: article.meta_description || article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      url: `https://launchdesk.online/blog/${article.slug}`,
    },
  };
}

export default async function BlogPage({ params }: BlogPageProps) {
  const article = await getArticle(params.slug);

  if (!article) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Back Button */}
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Blog
      </Link>

      {/* Article Header */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="text-xs font-medium bg-primary/10 text-primary px-3 py-1 rounded">
            {article.category.name}
          </span>
          {article.tags?.map((tag: any) => (
            <span key={tag.id} className="text-xs bg-muted px-2 py-1 rounded">
              #{tag.name}
            </span>
          ))}
        </div>

        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          {article.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <User className="w-4 h-4" />
            {article.author.first_name} {article.author.last_name}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            {new Date(article.published_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {article.reading_time} min read
          </span>
        </div>

        {article.author.bio && (
          <p className="text-sm text-muted-foreground mt-2">
            By {article.author.first_name} {article.author.last_name} - {article.author.bio}
          </p>
        )}
      </div>

      {/* Article Content */}
      <div 
        className="prose prose-lg max-w-none mb-8"
        dangerouslySetInnerHTML={{ __html: article.content }}
      />

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 pt-6 border-t">
        <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-accent transition-colors">
          <Heart className="w-4 h-4" />
          Like ({article.likes})
        </button>
        <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-accent transition-colors">
          <Share2 className="w-4 h-4" />
          Share ({article.shares})
        </button>
        <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-accent transition-colors">
          <Bookmark className="w-4 h-4" />
          Save
        </button>
      </div>

      {/* Related Articles */}
      <div className="mt-8 p-6 rounded-xl border bg-card">
        <h3 className="font-semibold mb-4">Related Articles</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/blog/essential-financial-metrics"
            className="p-4 rounded-lg border hover:bg-accent transition-colors"
          >
            <div className="font-medium">Essential Financial Metrics</div>
            <div className="text-sm text-muted-foreground">10 metrics every business owner should track</div>
          </Link>
          <Link
            href="/blog/marketing-startup-on-budget"
            className="p-4 rounded-lg border hover:bg-accent transition-colors"
          >
            <div className="font-medium">Marketing on a Budget</div>
            <div className="text-sm text-muted-foreground">Cost-effective strategies for startups</div>
          </Link>
        </div>
      </div>
    </div>
  );
}