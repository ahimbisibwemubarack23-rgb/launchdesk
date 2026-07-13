'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye, 
  Edit, 
  Trash2,
  RefreshCw,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Star,
  Globe,
  Calendar,
  DollarSign,
  Building2,
  FileText,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';

interface PendingOpportunity {
  id: string;
  title: string;
  slug: string;
  summary: string;
  ai_summary: string;
  opportunity_type: string;
  organization: { name: string; slug: string };
  country?: string;
  deadline?: string;
  funding_amount?: number;
  currency?: string;
  official_url: string;
  created_at: string;
  preview: {
    title: string;
    summary: string;
    organization: string;
    deadline?: string;
    funding?: number;
    type: string;
    country?: string;
    seo_ready: {
      title: string;
      description: string;
    };
  };
  recommendations: {
    related_opportunities: { id: string; title: string; slug: string }[];
    suggested_categories: string[];
  };
}

export default function ReviewDashboard() {
  const [opportunities, setOpportunities] = useState<PendingOpportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [stats, setStats] = useState({
    pending: 0,
    published_today: 0,
    published_total: 0,
    rejected: 0,
    categories: [],
  });
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showPreview, setShowPreview] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [editData, setEditData] = useState({
    summary: '',
    seo_title: '',
    meta_description: '',
  });

  const fetchPending = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/opportunities/pending?page=${page}&limit=10`);
      const data = await response.json();
      setOpportunities(data.data);
      setTotal(data.total);
    } catch (error) {
      console.error('Failed to fetch pending:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/opportunities/stats');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  useEffect(() => {
    fetchPending();
    fetchStats();
    // Refresh every 30 seconds
    const interval = setInterval(() => {
      fetchPending();
      fetchStats();
    }, 30000);
    return () => clearInterval(interval);
  }, [page]);

  const handleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === opportunities.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(opportunities.map(o => o.id));
    }
  };

  const handlePublish = async (id: string) => {
    if (!confirm('Publish this opportunity? It will go live immediately.')) return;
    
    try {
      const response = await fetch(`/api/admin/opportunities/${id}/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seo_title: editData.seo_title || undefined,
          meta_description: editData.meta_description || undefined,
          summary: editData.summary || undefined,
        }),
      });
      if (response.ok) {
        await fetchPending();
        await fetchStats();
        setEditing(null);
        setShowPreview(null);
      }
    } catch (error) {
      console.error('Failed to publish:', error);
    }
  };

  const handlePublishMultiple = async () => {
    if (!confirm(`Publish ${selectedIds.length} opportunities?`)) return;
    
    try {
      const response = await fetch('/api/admin/opportunities/publish-multiple', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds }),
      });
      if (response.ok) {
        setSelectedIds([]);
        await fetchPending();
        await fetchStats();
      }
    } catch (error) {
      console.error('Failed to publish multiple:', error);
    }
  };

  const handleReject = async (id: string) => {
    const reason = prompt('Why are you rejecting this opportunity?');
    if (!reason) return;
    
    try {
      const response = await fetch(`/api/admin/opportunities/${id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      if (response.ok) {
        await fetchPending();
        await fetchStats();
      }
    } catch (error) {
      console.error('Failed to reject:', error);
    }
  };

  const handleRejectMultiple = async () => {
    const reason = prompt('Why are you rejecting these opportunities?');
    if (!reason) return;
    
    try {
      const response = await fetch('/api/admin/opportunities/reject-multiple', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds, reason }),
      });
      if (response.ok) {
        setSelectedIds([]);
        await fetchPending();
        await fetchStats();
      }
    } catch (error) {
      console.error('Failed to reject multiple:', error);
    }
  };

  const handleIngest = async (url: string) => {
    if (!url) {
      const manualUrl = prompt('Enter the URL to ingest:');
      if (!manualUrl) return;
      url = manualUrl;
    }
    
    try {
      const response = await fetch('/api/admin/opportunities/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      if (response.ok) {
        await fetchPending();
        await fetchStats();
        alert('Opportunity ingested successfully!');
      }
    } catch (error) {
      console.error('Failed to ingest:', error);
      alert('Failed to ingest opportunity');
    }
  };

  const handleAutoIngest = async () => {
    if (!confirm('This will fetch opportunities from all configured sources. Continue?')) return;
    
    try {
      const response = await fetch('/api/admin/opportunities/ingest-auto', {
        method: 'POST',
      });
      if (response.ok) {
        await fetchPending();
        await fetchStats();
        alert('Auto-ingestion triggered! Check back in a few minutes.');
      }
    } catch (error) {
      console.error('Failed to trigger auto-ingest:', error);
    }
  };

  if (loading && opportunities.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 animate-spin text-primary mx-auto" />
          <p className="mt-4 text-muted-foreground">Loading pending opportunities...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Review Dashboard</h1>
          <p className="text-muted-foreground">
            Review and publish automatically discovered opportunities
          </p>
        </div>
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <button
            onClick={() => handleIngest('')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-accent transition-colors"
          >
            <FileText className="w-4 h-4" />
            Ingest URL
          </button>
          <button
            onClick={handleAutoIngest}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Auto-Ingest
          </button>
          <button
            onClick={fetchPending}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-accent transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="p-4 rounded-xl border bg-card">
          <div className="text-sm text-muted-foreground">Pending Review</div>
          <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <div className="text-sm text-muted-foreground">Published Today</div>
          <div className="text-2xl font-bold text-green-600">{stats.published_today}</div>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <div className="text-sm text-muted-foreground">Total Published</div>
          <div className="text-2xl font-bold text-blue-600">{stats.published_total}</div>
        </div>
        <div className="p-4 rounded-xl border bg-card">
          <div className="text-sm text-muted-foreground">Rejected</div>
          <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <div className="flex items-center gap-4 mb-4 p-4 bg-muted rounded-lg">
          <span className="text-sm font-medium">
            {selectedIds.length} selected
          </span>
          <button
            onClick={handlePublishMultiple}
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <ThumbsUp className="w-4 h-4" />
            Publish All
          </button>
          <button
            onClick={handleRejectMultiple}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <ThumbsDown className="w-4 h-4" />
            Reject All
          </button>
        </div>
      )}

      {/* Opportunities List */}
      <div className="space-y-4">
        {opportunities.length === 0 ? (
          <div className="text-center py-12">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
            <p className="text-muted-foreground mt-4">No pending opportunities! Everything is published or rejected.</p>
          </div>
        ) : (
          opportunities.map((opp) => (
            <div
              key={opp.id}
              className={`p-6 rounded-xl border bg-card hover:shadow-lg transition-all ${
                selectedIds.includes(opp.id) ? 'ring-2 ring-primary' : ''
              }`}
            >
              <div className="flex items-start gap-4">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(opp.id)}
                  onChange={() => handleSelect(opp.id)}
                  className="mt-1 rounded border"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="text-xs font-medium bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      {opp.opportunity_type}
                    </span>
                    <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Pending
                    </span>
                    {opp.recommendations.suggested_categories.map((cat) => (
                      <span key={cat} className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                        {cat}
                      </span>
                    ))}
                  </div>

                  <h3 className="text-lg font-semibold">{opp.title}</h3>
                  
                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mt-1">
                    <span className="flex items-center gap-1">
                      <Building2 className="w-3 h-3" />
                      {opp.organization.name}
                    </span>
                    {opp.country && (
                      <span className="flex items-center gap-1">
                        <Globe className="w-3 h-3" />
                        {opp.country}
                      </span>
                    )}
                    {opp.deadline && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(opp.deadline).toLocaleDateString()}
                      </span>
                    )}
                    {opp.funding_amount && (
                      <span className="flex items-center gap-1 font-medium">
                        <DollarSign className="w-3 h-3" />
                        {new Intl.NumberFormat('en-US', {
                          style: 'currency',
                          currency: opp.currency || 'USD',
                          maximumFractionDigits: 0,
                        }).format(opp.funding_amount)}
                      </span>
                    )}
                  </div>

                  {/* AI Summary Preview */}
                  <div className="mt-3 p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <Sparkles className="w-4 h-4 text-primary" />
                      AI Summary
                    </div>
                    <p className="text-sm mt-1">
                      {editing === opp.id ? (
                        <textarea
                          value={editData.summary || opp.ai_summary || opp.summary}
                          onChange={(e) => setEditData({ ...editData, summary: e.target.value })}
                          className="w-full p-2 rounded border bg-background text-sm"
                          rows={3}
                        />
                      ) : (
                        opp.ai_summary || opp.summary
                      )}
                    </p>
                  </div>

                  {/* SEO Preview */}
                  {opp.preview.seo_ready && (
                    <div className="mt-2 text-sm">
                      <div className="text-blue-600 hover:underline truncate">
                        {editing === opp.id ? (
                          <input
                            value={editData.seo_title || opp.preview.seo_ready.title}
                            onChange={(e) => setEditData({ ...editData, seo_title: e.target.value })}
                            className="w-full p-1 rounded border bg-background text-sm"
                          />
                        ) : (
                          opp.preview.seo_ready.title
                        )}
                      </div>
                      <div className="text-green-600 text-xs truncate">
                        {editing === opp.id ? (
                          <input
                            value={editData.meta_description || opp.preview.seo_ready.description}
                            onChange={(e) => setEditData({ ...editData, meta_description: e.target.value })}
                            className="w-full p-1 rounded border bg-background text-sm"
                          />
                        ) : (
                          opp.preview.seo_ready.description
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => {
                      if (editing === opp.id) {
                        setEditing(null);
                      } else {
                        setEditing(opp.id);
                        setEditData({
                          summary: opp.ai_summary || opp.summary,
                          seo_title: opp.preview?.seo_ready?.title || opp.title,
                          meta_description: opp.preview?.seo_ready?.description || '',
                        });
                      }
                    }}
                    className="p-2 rounded-lg hover:bg-accent transition-colors"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={() => setShowPreview(showPreview === opp.id ? null : opp.id)}
                    className="p-2 rounded-lg hover:bg-accent transition-colors"
                    title="Preview"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={() => handlePublish(opp.id)}
                    className="p-2 rounded-lg hover:bg-green-100 text-green-600 transition-colors"
                    title="Publish"
                  >
                    <CheckCircle className="w-5 h-5" />
                  </button>
                  
                  <button
                    onClick={() => handleReject(opp.id)}
                    className="p-2 rounded-lg hover:bg-red-100 text-red-600 transition-colors"
                    title="Reject"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Full Preview */}
              {showPreview === opp.id && (
                <div className="mt-4 p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">Full Preview</h4>
                  <div className="space-y-2 text-sm">
                    <p><strong>Title:</strong> {opp.preview.title}</p>
                    <p><strong>Summary:</strong> {opp.preview.summary}</p>
                    <p><strong>Organization:</strong> {opp.preview.organization}</p>
                    {opp.preview.deadline && (
                      <p><strong>Deadline:</strong> {new Date(opp.preview.deadline).toLocaleDateString()}</p>
                    )}
                    {opp.preview.funding && (
                      <p><strong>Funding:</strong> ${opp.preview.funding}</p>
                    )}
                    <p><strong>Type:</strong> {opp.preview.type}</p>
                    {opp.preview.country && <p><strong>Country:</strong> {opp.preview.country}</p>}
                    
                    {/* Related Opportunities */}
                    {opp.recommendations.related_opportunities.length > 0 && (
                      <div className="mt-2">
                        <p className="font-medium">Similar Opportunities:</p>
                        <ul className="list-disc pl-5">
                          {opp.recommendations.related_opportunities.map((rel) => (
                            <li key={rel.id}>
                              <Link href={`/opportunities/${rel.slug}`} className="text-primary hover:underline">
                                {rel.title}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {total > 10 && (
        <div className="flex justify-center gap-2 mt-8">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-lg border hover:bg-accent transition-colors disabled:opacity-50"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-4 py-2">
            Page {page} of {Math.ceil(total / 10)}
          </span>
          <button
            onClick={() => setPage(p => p + 1)}
            disabled={page >= Math.ceil(total / 10)}
            className="px-4 py-2 rounded-lg border hover:bg-accent transition-colors disabled:opacity-50"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}