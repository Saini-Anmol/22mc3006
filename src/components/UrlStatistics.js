import React, { useState, useEffect } from 'react';
import { BarChart3, ExternalLink, Clock, MapPin, MousePointer, Calendar, Globe, Copy, Check } from 'lucide-react';

const mockClicks = [
  {
    id: '1',
    timestamp: new Date('2024-01-15T10:30:00Z'),
    source: 'Direct',
    location: 'New York, USA'
  },
  {
    id: '2',
    timestamp: new Date('2024-01-15T11:45:00Z'),
    source: 'Social Media',
    location: 'London, UK'
  },
  {
    id: '3',
    timestamp: new Date('2024-01-15T14:20:00Z'),
    source: 'Email',
    location: 'Tokyo, Japan'
  }
];

const mockShortenedUrls = [
  {
    id: '1',
    originalUrl: 'https://www.example.com/very/long/url/that/needs/to/be/shortened',
    shortCode: 'abc123',
    shortUrl: 'https://short.ly/abc123',
    createdAt: new Date('2024-01-15T09:00:00Z'),
    expiresAt: new Date('2024-02-15T09:00:00Z'),
    clickCount: 3,
    clicks: mockClicks
  },
  {
    id: '2',
    originalUrl: 'https://github.com/user/repository',
    shortCode: 'xyz789',
    shortUrl: 'https://short.ly/xyz789',
    createdAt: new Date('2024-01-14T16:30:00Z'),
    expiresAt: new Date('2024-01-21T16:30:00Z'),
    clickCount: 7,
    clicks: [
      ...mockClicks,
      {
        id: '4',
        timestamp: new Date('2024-01-16T08:15:00Z'),
        source: 'Search Engine',
        location: 'San Francisco, USA'
      },
      {
        id: '5',
        timestamp: new Date('2024-01-16T12:30:00Z'),
        source: 'Referral',
        location: 'Berlin, Germany'
      }
    ]
  }
];

const UrlStatistics = () => {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUrls = async () => {
      try {
        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 300));
        setUrls(mockShortenedUrls);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUrls();
  }, []);

  const ClickItem = ({ click, index }) => {
    const formatTimestamp = (date) => {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }).format(date);
    };

    const getSourceColor = (source) => {
      const colors = {
        'Direct': 'bg-blue-100 text-blue-800',
        'Social Media': 'bg-purple-100 text-purple-800',
        'Email': 'bg-green-100 text-green-800',
        'Search Engine': 'bg-yellow-100 text-yellow-800',
        'Referral': 'bg-orange-100 text-orange-800'
      };
      return colors[source] || 'bg-gray-100 text-gray-800';
    };

    return (
      <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-600 font-semibold text-xs">{index + 1}</span>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">
                {formatTimestamp(click.timestamp)}
              </span>
            </div>
            <div className="flex items-center space-x-2 mt-1">
              <MapPin className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500">{click.location}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 text-xs rounded-full ${getSourceColor(click.source)}`}>
            {click.source}
          </span>
          <Globe className="w-4 h-4 text-gray-400" />
        </div>
      </div>
    );
  };

  const UrlCard = ({ url }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleCopy = async (text) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy: ', err);
      }
    };

    const isExpired = new Date() > url.expiresAt;
    const timeUntilExpiry = url.expiresAt.getTime() - Date.now();
    const daysUntilExpiry = Math.ceil(timeUntilExpiry / (1000 * 60 * 60 * 24));

    return (
      <div className="card animate-fade-in">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {url.shortCode}
              </h3>
              <span className={`px-2 py-1 text-xs rounded-full ${
                isExpired 
                  ? 'bg-red-100 text-red-800' 
                  : daysUntilExpiry <= 7 
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-green-100 text-green-800'
              }`}>
                {isExpired ? 'Expired' : `${daysUntilExpiry} days left`}
              </span>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <ExternalLink className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600 truncate">{url.originalUrl}</span>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <MousePointer className="w-4 h-4 text-primary-500" />
                  <span className="text-sm font-medium text-gray-700">{url.clickCount} clicks</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-500">
                    Created {url.createdAt.toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                {url.shortUrl}
              </span>
              <button
                onClick={() => handleCopy(url.shortUrl)}
                className="p-1 text-gray-400 hover:text-primary-500 transition-colors duration-200"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          </div>
        </div>

        {url.clickCount > 0 && (
          <div className="border-t pt-4">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 transition-colors duration-200"
            >
              <BarChart3 size={16} />
              <span className="text-sm font-medium">
                {isExpanded ? 'Hide' : 'Show'} Details
              </span>
            </button>

            {isExpanded && (
              <div className="mt-4 space-y-3">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Click History</h4>
                  <div className="space-y-2">
                    {url.clicks.map((click, index) => (
                      <ClickItem key={click.id} click={click} index={index} />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const totalClicks = urls.reduce((sum, url) => sum + url.clickCount, 0);
  const activeUrls = urls.filter(url => new Date() <= url.expiresAt).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-full mb-4">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">URL Analytics</h1>
            <p className="text-lg text-gray-600">Track clicks and performance</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="card text-center">
              <div className="text-3xl font-bold text-primary-600 mb-2">{urls.length}</div>
              <div className="text-sm text-gray-600">Total URLs</div>
            </div>
            <div className="card text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">{activeUrls}</div>
              <div className="text-sm text-gray-600">Active URLs</div>
            </div>
            <div className="card text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">{totalClicks}</div>
              <div className="text-sm text-gray-600">Total Clicks</div>
            </div>
            <div className="card text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {urls.length > 0 ? Math.round(totalClicks / urls.length) : 0}
              </div>
              <div className="text-sm text-gray-600">Avg Clicks</div>
            </div>
          </div>

          <div className="space-y-6">
            {urls.length === 0 ? (
              <div className="card text-center py-12">
                <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">No URLs Found</h3>
                <p className="text-gray-500">Create your first shortened URL to see analytics.</p>
              </div>
            ) : (
              urls.map((url) => (
                <UrlCard key={url.id} url={url} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UrlStatistics;
